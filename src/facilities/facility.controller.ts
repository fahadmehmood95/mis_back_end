import { Controller, Get, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { FacilityService } from './facility.service';
import { JwtOrAuthGuard } from 'src/auth/jwt-or-auth.guard';

@ApiTags('Facilities')
@UseGuards(JwtOrAuthGuard)
@ApiBearerAuth()
@ApiUnauthorizedResponse({
  description: 'Unauthorized - token missing or invalid',
})
@Controller('facilities')
export class FacilityController {
  constructor(private readonly facilityService: FacilityService) {}

  @Get()
  @ApiOperation({
    summary: 'Get all facilities',
    description: 'Returns all facilities with their district info.',
  })
  @ApiOkResponse({
    description: 'Facilities fetched successfully',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'number', example: 1 },
          name: { type: 'string', example: 'DHQ Hospital Karachi' },
          district: {
            type: 'object',
            properties: {
              id: { type: 'number', example: 3 },
              name: { type: 'string', example: 'Karachi' },
            },
          },
        },
      },
    },
  })
  findAll() {
    return this.facilityService.findAll();
  }
}
