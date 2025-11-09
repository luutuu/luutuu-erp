import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';
import { createCanvas, loadImage, Image, CanvasRenderingContext2D } from 'canvas';
import { CaptchaResult, CaptchaStore, VerifyResult } from './captcha.interface';
import * as shortid from 'shortid';
import { promises as fs } from 'fs';
import * as path from 'path';

@Injectable()
export class CaptchaService {
  constructor(
    @Inject(CACHE_MANAGER)
    private cacheManager: CacheManager
  ) {}
  // 验证码图片尺寸
  private readonly IMAGE_WIDTH = 300;
  private readonly IMAGE_HEIGHT = 150;
  // 滑块尺寸
  private readonly SLIDER_WIDTH = 50;
  private readonly SLIDER_HEIGHT = 50;
  // 验证码有效期(hs)
  private readonly CAPTCHA_EXPIRES = 60 * 1000;
  // 验证容错范围(像素)
  private readonly TOLERANCE = 5;

  /**
   * 生成滑块验证码
   */
  async generateCaptcha(): Promise<CaptchaResult> {
    // 生成随机位置
    const x = this.randomNumber(this.SLIDER_WIDTH, this.IMAGE_WIDTH - this.SLIDER_WIDTH * 2);
    const y = this.randomNumber(0, this.IMAGE_HEIGHT - this.SLIDER_HEIGHT);

    // 生成背景图和滑块图
    const { backgroundImage, sliderImage } = await this.generateImages(x, y);

    // 生成唯一ID
    const id = shortid.generate();

    // 存储验证码信息到Redis
    await this.cacheManager.set(`CAPTCHA:${id}`, { x, y, createdAt: Date.now() }, this.CAPTCHA_EXPIRES);

    return {
      id,
      backgroundImage,
      sliderImage,
      sliderY: y,
    };
  }

  /**
   * 验证滑块位置
   */
  async verifyCaptcha(id: string, userX: number): Promise<VerifyResult> {
    // 从Redis获取验证码信息
    const captcha = await this.cacheManager.get<CaptchaStore>(`CAPTCHA:${id}`);

    if (!captcha) {
      return { success: false, message: '验证码已过期或不存在' };
    }

    // 验证位置是否正确
    const isSuccess = Math.abs(userX - captcha.x) <= this.TOLERANCE;

    // 无论验证成功与否，都删除验证码
    await this.cacheManager.del(`CAPTCHA:${id}`);

    return {
      success: isSuccess,
      message: isSuccess ? '验证成功' : '验证失败，请重试',
    };
  }

  /**
   * 生成背景图和滑块图
   */
  private async generateImages(x: number, y: number): Promise<{ backgroundImage: string; sliderImage: string }> {
    // 创建背景图
    const backgroundCanvas = createCanvas(this.IMAGE_WIDTH, this.IMAGE_HEIGHT);
    const backgroundCtx = backgroundCanvas.getContext('2d');

    // 创建滑块图
    const sliderCanvas = createCanvas(this.SLIDER_WIDTH, this.SLIDER_HEIGHT);
    sliderCanvas.width = this.SLIDER_WIDTH;
    sliderCanvas.height = this.SLIDER_HEIGHT;
    const sliderCtx = sliderCanvas.getContext('2d');

    try {
      const background = await this.loadRandomImage();
      backgroundCtx.drawImage(background, 0, 0, this.IMAGE_WIDTH, this.IMAGE_HEIGHT);

      // sliderImage绘制（不变）
      sliderCtx.save();
      this.drawSliderShape(sliderCtx, 0, 0, false, true);
      sliderCtx.clip();
      sliderCtx.drawImage(
        background,
        x,
        y,
        this.SLIDER_WIDTH,
        this.SLIDER_HEIGHT, // 源区域
        0,
        0,
        this.SLIDER_WIDTH,
        this.SLIDER_HEIGHT // 目标区域
      );
      sliderCtx.restore();
      this.drawSliderShape(sliderCtx, 0, 0, false, false);

      // 在背景图上绘制滑块形状的镂空区域
      this.drawSliderShape(backgroundCtx, x, y, true);

      // 给缺块区域添加内阴影
      backgroundCtx.save();
      this.drawSliderShape(backgroundCtx, x, y, false, true); // 只绘制路径
      backgroundCtx.clip();
      backgroundCtx.globalCompositeOperation = 'source-atop';
      const size = this.SLIDER_WIDTH;
      const grad = backgroundCtx.createRadialGradient(
        x + size / 2,
        y + size / 2,
        size / 4,
        x + size / 2,
        y + size / 2,
        size / 2
      );
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(0,0,0,0.25)');
      backgroundCtx.fillStyle = grad;
      backgroundCtx.fillRect(x, y, size, size);
      backgroundCtx.restore();

      // 转换为base64格式
      const backgroundImage = backgroundCanvas.toDataURL('image/png');
      const sliderImage = sliderCanvas.toDataURL('image/png');

      return { backgroundImage, sliderImage };
    } catch (error) {
      console.error('生成验证码图片失败:', error);
      throw new Error('生成验证码失败');
    }
  }

  /**
   * 绘制滑块形状
   * @param ctx
   * @param x
   * @param y
   * @param isHollow 是否镂空
   * @param onlyPath 是否只绘制路径（不填充/描边/阴影等）
   */
  private drawSliderShape(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    isHollow: boolean,
    onlyPath: boolean = false
  ) {
    const size = this.SLIDER_WIDTH;
    const radius = 8;
    ctx.save();
    ctx.beginPath();

    ctx.moveTo(x, y);
    ctx.lineTo(x + size / 2 - radius, y);
    ctx.arc(x + size / 2, y, radius, Math.PI, 0, true);
    ctx.lineTo(x + size, y);
    ctx.lineTo(x + size, y + size / 2 - radius);
    ctx.arc(x + size, y + size / 2, radius, -Math.PI / 2, Math.PI / 2, true);
    ctx.lineTo(x + size, y + size);
    ctx.lineTo(x, y + size);
    ctx.lineTo(x, y);
    ctx.closePath();

    if (onlyPath) {
      ctx.restore();
      return;
    }

    if (isHollow) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,1)';
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    } else {
      ctx.shadowColor = 'rgba(0,0,0,0.2)';
      ctx.shadowBlur = 4;
      ctx.fillStyle = 'rgba(0,0,0,0)'; // 透明填充
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#aaa';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }

  /**
   * 生成指定范围内的随机数
   */
  private randomNumber(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1) + min);
  }

  private async loadRandomImage(): Promise<Image> {
    const assetsDir = path.resolve(__dirname, '_assets/captcha');
    const files = await fs.readdir(assetsDir);
    const images = files.filter((file) => /\.(png|jpg|jpeg)$/i.test(file));
    if (images.length === 0) {
      throw new Error('No captcha images found');
    }
    const randomImage = images[Math.floor(Math.random() * images.length)];
    const imagePath = path.join(assetsDir, randomImage);
    return loadImage(imagePath);
  }
}
