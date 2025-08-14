export class UserData {
  idUser: string;
  profileId?: string;
  userName: string;
  fullName?: string;
  phone?: string;
  mail?: string;
  roleId: number;
  strRole: string;
  urlImage?: string;
  idWallet?: string;
}

export class UserSocialRequest {
  name: string;
  lastName: string;
  imagen: string;
  email: string;
  id: string;
}

export class UserTokenData {
  token: string;
  expiration: number;
  isAdmin: boolean;
  idUser: string;
  idProfile?: string;
  role?: string;
}

export class UserValidationCode {
  userId: string;
  code: number;
}

export class UserRegisterData {
  password?: string;
  userName?: string;
  phone?: string;
  mail?: string;
}
