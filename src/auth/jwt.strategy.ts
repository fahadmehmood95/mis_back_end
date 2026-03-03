import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ACCESS_TOKEN, ADMIN_ACCESS_TOKEN } from 'src/common/app.constants';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    console.log('JwtStrategy initialized');
    const JWT_SECRET =
      process.env.JWT_ACCESS_SECRET ||
      process.env.JWT_SECRET ||
      'dev_jwt_secret';
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request & { cookies?: any }) => {
          return (
            req?.cookies?.[ACCESS_TOKEN] ??
            req?.cookies?.[ADMIN_ACCESS_TOKEN] ??
            null
          );
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: JWT_SECRET,
    });
  }

  async validate(payload: any) {
    return {
      userId: payload.sub,
      role: payload.role,
      districtId: payload.districtId ?? null,
    };
  }
}
