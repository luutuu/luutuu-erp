import { Inject, Injectable } from '@nestjs/common';
import { CheckTokenStatusEnum } from './auth.interface';
import { JWTEncodeParams, UserSessionData } from 'src/login/login.interface';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { LoginCachePrefix } from 'src/login/login.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import * as shortid from 'shortid';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';

@Injectable()
export class AuthService {
  constructor(
    @Inject(CACHE_MANAGER)
    private cacheManager: CacheManager,
    private jwtService: JwtService,
    @Inject(WINSTON_MODULE_PROVIDER)
    private readonly logger: Logger
  ) {}

  async checkToken(token: string): Promise<
    | {
        status: CheckTokenStatusEnum.ERROR | CheckTokenStatusEnum.LOGIN_ELSE_WHERE | CheckTokenStatusEnum.EXPIRED;
      }
    | {
        sessionData: UserSessionData;
        status: CheckTokenStatusEnum.SUCCESS;
        tokenData: JWTEncodeParams;
      }
  > {
    try {
      const verified = this.verifyToken(token);
      // verify error!
      if (verified && 'status' in verified) return verified;

      // Get redis Data;
      const sessionData = await this.cacheManager.get<UserSessionData>(`${LoginCachePrefix}:${verified['id']}`);
      if (!sessionData) return { status: CheckTokenStatusEnum.ERROR };

      if (sessionData.token === token) {
        // session token === token, user login
        return {
          status: CheckTokenStatusEnum.SUCCESS,
          sessionData: sessionData,
          tokenData: verified,
        };
      } else if (sessionData.renewToken && sessionData.renewToken === token) {
        // token is renew token
        if (verified['loginTime'] && Date.now() - verified['loginTime'] > 1000 * 60 * 10) {
          // 如果新的登录时间距离上次登录时间超过10分钟，则将缓存中的renewToken字段替换到token字段，并删除renewToken字段
          sessionData.token = sessionData.renewToken;
          delete sessionData.renewToken;
          // 重新添加到缓存，
          await this.addUserLoginSession(sessionData._id, sessionData, sessionData.remember);
          this.logger.info(`User ${sessionData.phone} renew token has been updated to cache.`);
        }
        // 续的token认证成功
        return {
          status: CheckTokenStatusEnum.SUCCESS,
          sessionData: sessionData,
          tokenData: verified,
        };
      } else {
        // session token !== token, user login on else where
        return { status: CheckTokenStatusEnum.LOGIN_ELSE_WHERE };
      }
    } catch (e) {
      // await this.userService.toggleRemoveSession(token).catch(() => void(0))
      if (e && e.name === 'TokenExpiredError') return { status: CheckTokenStatusEnum.EXPIRED };
      return { status: CheckTokenStatusEnum.ERROR };
    }
  }

  async refreshToken(sessionData: UserSessionData): Promise<string> {
    // 创建用户特定的锁键
    const lockKey = `refresh_token_lock:${sessionData._id}`;

    // 尝试获取锁，超时时间5秒
    const lockAcquired = await this.acquireLock(lockKey, 5000);

    if (!lockAcquired) {
      // 如果无法获取锁，说明可能有其他请求正在处理token刷新
      // 直接从缓存中获取最新的sessionData并返回现有的renewToken
      this.logger.info(
        `Concurrent refresh token request detected for user ${sessionData._id}, returning existing renewToken`
      );
      const latestSessionData = await this.cacheManager.get<UserSessionData>(`${LoginCachePrefix}:${sessionData._id}`);
      if (latestSessionData?.renewToken) {
        return latestSessionData.renewToken;
      }

      // 如果没有找到现有的renewToken，则生成一个新的
      const newToken = this.generateJWToken(sessionData._id, sessionData.remember);
      return newToken;
    }

    try {
      // 再次检查是否已经存在renewToken，防止重复生成
      const latestSessionData = await this.cacheManager.get<UserSessionData>(`${LoginCachePrefix}:${sessionData._id}`);
      if (latestSessionData?.renewToken) {
        this.logger.info(`Renew token already exists for user ${sessionData._id}`);
        return latestSessionData.renewToken;
      }

      const newToken = this.generateJWToken(sessionData._id, sessionData.remember);

      // 将新的token存入缓存，原token继续使用，刷新redis过期时间
      await this.addUserLoginSession(
        sessionData._id,
        {
          ...sessionData,
          renewToken: newToken,
        },
        sessionData.remember
      );

      this.logger.info(`Successfully generated renew token for user ${sessionData._id}`);
      return newToken;
    } finally {
      // 释放锁
      await this.releaseLock(lockKey);
    }
  }

  /**
   * 尝试获取分布式锁
   * @param lockKey 锁的键名
   * @param expire 锁的过期时间（毫秒）
   * @returns 如果成功获取锁则返回true，否则返回false
   */
  private async acquireLock(lockKey: string, expire: number = 5000): Promise<boolean> {
    // 使用setnx命令尝试获取锁
    // 如果键不存在，则设置键并返回true
    // 如果键已存在，则返回false
    try {
      // 尝试直接使用Redis客户端设置锁
      const cacheStore: any = this.cacheManager;
      if (cacheStore.store?.client) {
        // 如果可以直接访问Redis客户端
        const result = await cacheStore.store.client.set(lockKey, '1', 'PX', expire, 'NX');
        this.logger.info(`Successfully acquired lock ${lockKey}`);
        return result === 'OK';
      } else if (cacheStore.stores?.[0]?.store?.client) {
        // 如果可以通过stores属性访问Redis客户端
        const result = await cacheStore.stores[0].store.client.set(lockKey, '1', 'PX', expire, 'NX');
        this.logger.info(`Successfully acquired lock ${lockKey}`);
        return result === 'OK';
      }
      // 如果无法直接访问Redis客户端，使用通用方法
      const existing = await this.cacheManager.get(lockKey);
      if (existing) {
        return false;
      }
      await this.cacheManager.set(lockKey, '1', expire);
      this.logger.info(`Successfully acquired lock ${lockKey}`);
      return true;
    } catch (error) {
      // 出现异常时，尝试通用方法
      try {
        const existing = await this.cacheManager.get(lockKey);
        if (existing) {
          return false;
        }
        await this.cacheManager.set(lockKey, '1', expire);
        this.logger.info(`Successfully acquired lock ${lockKey} using fallback method`);
        return true;
      } catch (e) {
        // 如果仍然失败，为避免阻塞，直接返回false
        this.logger.warn(`Failed to acquire lock ${lockKey}: ${error.message}`);
        return false;
      }
    }
  }

  /**
   * 释放分布式锁
   * @param lockKey 锁的键名
   */
  private async releaseLock(lockKey: string): Promise<void> {
    try {
      const cacheStore: any = this.cacheManager;
      if (cacheStore.store?.client) {
        await cacheStore.store.client.del(lockKey);
      } else if (cacheStore.stores?.[0]?.store?.client) {
        await cacheStore.stores[0].store.client.del(lockKey);
      } else {
        await this.cacheManager.del(lockKey);
      }
      this.logger.info(`Successfully released lock: ${lockKey}`);
    } catch (error) {
      try {
        await this.cacheManager.del(lockKey);
      } catch (e) {
        this.logger.warn(`Failed to release lock ${lockKey}: ${error.message}`);
      }
    }
  }

  async addUserLoginSession(
    userId: string,
    sessionData: UserSessionData,
    remember?: boolean
  ): Promise<UserSessionData> {
    return await this.cacheManager.set<UserSessionData>(
      `${LoginCachePrefix}:${userId}`,
      sessionData,
      this.generateRedisExpiresIn(remember)
    );
  }

  async expiredSessionByUserId(userId: string): Promise<boolean> {
    return await this.cacheManager.del(`${LoginCachePrefix}:${userId}`);
  }

  verifyToken(token: string): JWTEncodeParams | { status: CheckTokenStatusEnum.ERROR } {
    const verified = this.jwtService.verify<JWTEncodeParams>(token);
    if (!verified) {
      return {
        status: CheckTokenStatusEnum.ERROR,
      };
    } else {
      return {
        id:
          typeof verified === 'object' && 'id' in verified && typeof verified['id'] === 'string' ? verified['id'] : '',
        loginTime:
          typeof verified === 'object' && 'loginTime' in verified && typeof verified['loginTime'] === 'number'
            ? verified['loginTime']
            : 0,
      };
    }
  }

  generateJWToken(userid: string, remember?: boolean): string {
    const encode: JWTEncodeParams = {
      id: userid,
      loginTime: Date.now(),
    };
    return this.jwtService.sign(encode, {
      expiresIn: this.generateJWTExpiresIn(remember),
    });
  }

  generateJWTExpiresIn(remember?: boolean) {
    return remember ? `${7 * 24}h` : '24h';
  }

  generateRedisExpiresIn(remember?: boolean) {
    // 86400000 ms = 1d
    return remember ? 7 * 86400000 : 86400000;
  }

  generatePassword(password: string): { password: string; salt: string } {
    const salt = shortid.generate();
    return {
      password: bcrypt.hashSync(salt + password),
      salt: salt,
    };
  }

  validatePassword(inputPassword: string, salt?: string, dbPassword?: string): boolean {
    if (!salt || !dbPassword) return false;
    return bcrypt.compareSync(salt + inputPassword, dbPassword);
  }
}
