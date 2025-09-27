/// <reference path="./types/index.d.ts" />

interface IAppOption {
  globalData: {
    userInfo?: {
      _id?: string;
      _openid?: string;
      nickName?: string;
      avatarUrl?: string;
      gender?: number;
      country?: string;
      province?: string;
      city?: string;
      isLogin?: boolean;
      userId?: string;
      createTime?: Date;
      lastLoginTime?: Date;
    } | null;
    isLoggedIn: boolean;
  },

  checkLoginStatus(): Promise<void>;
  login(userInfo: any): Promise<{ success: boolean; data?: any; message?: string }>;
  logout(): Promise<{ success: boolean; message?: string }>;
}