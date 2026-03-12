import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
  ValidationPipe,
  UsePipes,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiUnauthorizedResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiBody,
  ApiForbiddenResponse,
  ApiParam,
  ApiNotFoundResponse,
} from '@nestjs/swagger';
import { Request } from 'express';
import { JwtUserAuthGuard } from 'src/auth/jwt-user-auth.guard';
import { FacilityInchargeGuard } from 'src/auth/facility-incharge.guard';
import { StoreKeeperFacilityInchargeDhoGuard } from 'src/auth/store-keeper-facility-incharge-dho.guard';
import { DhoStoreKeeperGuard } from 'src/auth/dho-store-keeper.guard';
import { FacilityOrderService } from './facility-order.service';
import { CreateFacilityOrderDto } from './dto/create-facility-order.dto';

@ApiTags('Facility Orders')
@UseGuards(JwtUserAuthGuard)
@ApiBearerAuth()
@ApiUnauthorizedResponse({
  description: 'Unauthorized - token missing or invalid',
})
@Controller('facility-order')
export class FacilityOrderController {
  constructor(private readonly facilityOrderService: FacilityOrderService) {}

  @Post()
  @UseGuards(FacilityInchargeGuard)
  @ApiOperation({
    summary: 'Create facility order',
    description:
      'Creates a facility order with a list of medicines and quantities. Accessible by Facility Incharge only. The facility and district are resolved from the logged-in user.',
  })
  @ApiBody({ type: CreateFacilityOrderDto })
  @ApiCreatedResponse({
    description: 'Facility order created successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        status: { type: 'number', example: 201 },
        message: {
          type: 'string',
          example: 'Facility order created successfully',
        },
        data: {
          type: 'object',
          properties: {
            id: { type: 'number', example: 1 },
            orderNumber: { type: 'string', example: 'FO-20260308-1' },
            orderStatus: { type: 'string', example: 'Sent to DHO' },
            facilityId: { type: 'number', example: 3 },
            districtId: { type: 'number', example: 2 },
            createdAt: {
              type: 'string',
              format: 'date-time',
              example: '2026-03-08T10:00:00.000Z',
            },
          },
        },
      },
    },
  })
  @ApiForbiddenResponse({
    description: 'Access restricted to Facility Incharge only',
  })
  @UsePipes(new ValidationPipe({ whitelist: true }))
  create(@Req() request: Request, @Body() dto: CreateFacilityOrderDto) {
    const user = request.user as any;
    return this.facilityOrderService.create(dto, user.sub, user.facilityId);
  }

  @Get()
  @UseGuards(StoreKeeperFacilityInchargeDhoGuard)
  @ApiOperation({
    summary: 'Get facility orders',
    description:
      'Admin: fetches all orders. Facility Incharge: fetches orders by their facility. DHO / Store Keeper: fetches orders by their district.',
  })
  @ApiOkResponse({
    description: 'Facility orders fetched successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        status: { type: 'number', example: 200 },
        message: {
          type: 'string',
          example: 'Facility orders fetched successfully',
        },
        data: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'number', example: 1 },
              orderNumber: { type: 'string', example: 'FO-20260308-1' },
              orderStatus: {
                type: 'string',
                enum: [
                  'Sent to DHO',
                  'Approved by DHO',
                  'In preparation',
                  'Sent to Facility',
                  'Received by Facility',
                ],
                example: 'Sent to DHO',
              },
              facilityId: { type: 'number', example: 3 },
              districtId: { type: 'number', example: 2 },
              createdAt: {
                type: 'string',
                format: 'date-time',
                example: '2026-03-08T10:00:00.000Z',
              },
              updatedAt: {
                type: 'string',
                format: 'date-time',
                example: '2026-03-08T10:00:00.000Z',
              },
              details: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'number', example: 10 },
                    facilityOrderId: { type: 'number', example: 1 },
                    medicineId: { type: 'number', example: 3 },
                    medicineVariantId: { type: 'number', example: 7 },
                    quantity: { type: 'number', example: 50 },
                  },
                },
              },
            },
          },
        },
      },
    },
  })
  @ApiForbiddenResponse({
    description:
      'Access restricted to Store Keeper, Facility Incharge, or DHO only',
  })
  findAll(@Req() request: Request) {
    const user = request.user as any;
    return this.facilityOrderService.findAll(
      user.role,
      user.facilityId,
      user.districtId,
    );
  }

  @Get(':id/details')
  @UseGuards(StoreKeeperFacilityInchargeDhoGuard)
  @ApiOperation({
    summary: 'Get facility order by ID',
    description: 'Returns a single facility order with its order details.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    required: true,
    example: 1,
    description: 'Facility order ID',
  })
  @ApiOkResponse({
    description: 'Facility order fetched successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        status: { type: 'number', example: 200 },
        message: {
          type: 'string',
          example: 'Facility order fetched successfully',
        },
        data: {
          type: 'object',
          properties: {
            id: { type: 'number', example: 1 },
            orderNumber: { type: 'string', example: 'FO-20260308-1' },
            orderStatus: {
              type: 'string',
              enum: [
                'Sent to DHO',
                'Approved by DHO',
                'In preparation',
                'Sent to Facility',
                'Received by Facility',
              ],
              example: 'Sent to DHO',
            },
            facilityId: { type: 'number', example: 3 },
            districtId: { type: 'number', example: 2 },
            createdAt: {
              type: 'string',
              format: 'date-time',
              example: '2026-03-08T10:00:00.000Z',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              example: '2026-03-08T10:00:00.000Z',
            },
            details: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'number', example: 10 },
                  facilityOrderId: { type: 'number', example: 1 },
                  medicineId: { type: 'number', example: 3 },
                  medicineVariantId: { type: 'number', example: 7 },
                  quantity: { type: 'number', example: 50 },
                },
              },
            },
          },
        },
      },
    },
  })
  @ApiNotFoundResponse({ description: 'Facility order not found' })
  @ApiForbiddenResponse({
    description:
      'Access restricted to Store Keeper, Facility Incharge, or DHO only',
  })
  findById(@Param('id', ParseIntPipe) id: number, @Req() request: Request) {
    const user = request.user as any;
    return this.facilityOrderService.findById(
      id,
      user.role,
      user.facilityId,
      user.districtId,
    );
  }

  @Patch(':id')
  @UseGuards(FacilityInchargeGuard)
  @ApiOperation({
    summary: 'Add details to a facility order',
    description:
      'Adds new order detail items to an existing facility order. Only the creator of the order (Facility Incharge) can add details.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    required: true,
    example: 1,
    description: 'Facility order ID',
  })
  @ApiBody({ type: CreateFacilityOrderDto })
  @ApiOkResponse({ description: 'Order details added successfully' })
  @ApiNotFoundResponse({ description: 'Facility order not found' })
  @ApiForbiddenResponse({
    description: 'Access restricted to the order creator only',
  })
  @UsePipes(new ValidationPipe({ whitelist: true }))
  addOrderDetails(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: Request,
    @Body() dto: CreateFacilityOrderDto,
  ) {
    const user = request.user as any;
    return this.facilityOrderService.addOrderDetails(id, user.sub, dto);
  }

  @Patch(':id/next-status')
  @UseGuards(StoreKeeperFacilityInchargeDhoGuard)
  @HttpCode(200)
  @ApiOperation({
    summary: 'Advance facility order to next status',
    description:
      'DHO: moves "Sent to DHO" → "Approved by DHO". Store Keeper: moves "Approved by DHO" → "In preparation" or "In preparation" → "Sent to Facility". Returns 409 if the current status is invalid for the role.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    required: true,
    example: 1,
    description: 'Facility order ID',
  })
  @ApiOkResponse({
    description: 'Order status updated successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        status: { type: 'number', example: 200 },
        message: {
          type: 'string',
          example: 'Order status updated successfully',
        },
        data: {
          type: 'object',
          properties: {
            id: { type: 'number', example: 1 },
            orderStatus: { type: 'string', example: 'Approved by DHO' },
          },
        },
      },
    },
  })
  @ApiNotFoundResponse({ description: 'Facility order not found' })
  @ApiForbiddenResponse({
    description: 'Access restricted to DHO or Store Keeper only',
  })
  updateOrderStatus(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: Request,
  ) {
    const user = request.user as any;
    return this.facilityOrderService.updateOrderStatus(id, user.role);
  }

  @Delete(':id/details/:facilityOrderDetailsId')
  @UseGuards(FacilityInchargeGuard)
  @HttpCode(200)
  @ApiOperation({
    summary: 'Delete a facility order detail',
    description:
      'Deletes a specific order detail from a facility order. Accessible by Facility Incharge only.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    required: true,
    example: 1,
    description: 'Facility order ID',
  })
  @ApiParam({
    name: 'facilityOrderDetailsId',
    type: Number,
    required: true,
    example: 5,
    description: 'Facility order detail ID',
  })
  @ApiOkResponse({ description: 'Order detail deleted successfully' })
  @ApiNotFoundResponse({ description: 'Facility order or detail not found' })
  @ApiForbiddenResponse({
    description: 'Access restricted to Facility Incharge only',
  })
  deleteOrderDetail(
    @Param('id', ParseIntPipe) id: number,
    @Param('facilityOrderDetailsId', ParseIntPipe)
    facilityOrderDetailsId: number,
  ) {
    return this.facilityOrderService.deleteOrderDetail(
      id,
      facilityOrderDetailsId,
    );
  }
}
