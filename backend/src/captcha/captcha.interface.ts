export interface Captcha {}

export interface CaptchaResult {
  id: string;
  backgroundImage: string; // base64格式的背景图
  sliderImage: string; // base64格式的滑块图
  sliderY: number;
}
export interface VerifyResult {
  success: boolean;
  message?: string;
}
export interface CaptchaStore {
  x: number;
  y: number;
  createdAt: number;
}
