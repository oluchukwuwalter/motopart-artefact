import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  SpecialOrderMessageSender,
  SpecialOrderStatus,
  SpecialOrderPaymentStatus,
  SpecialOrderDeliveryStatus,
  SpecialOrderPaymentMethod,
} from '@prisma/client';

import { CreateSpecialOrderDto } from './dto/create-special-order.dto';
import { SpecialOrderMessageDto } from './dto/special-order-message.dto';
import { DeclineSpecialOrderDto } from './dto/decline-special-order.dto';
import { RequestInformationDto } from './dto/request-information.dto';
import { ConfirmSpecialOrderDto } from './dto/confirm-special-order.dto';
import { R2Service } from '../storage/r2.service';
import { SpecialOrderUploadUrlDto } from './dto/special-order-upload-url.dto';
import { AttachSpecialOrderFileDto } from './dto/attach-special-order-file.dto';

@Injectable()
export class SpecialOrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly r2Service: R2Service,
  ) {}

  async createSpecialOrderUploadUrl(
    userId: string,
    specialOrderId: string,
    dto: SpecialOrderUploadUrlDto,
  ) {
    await this.findOneForCustomer(userId, specialOrderId);

    const folder = `special-orders/${specialOrderId}`;

    return this.r2Service.createPresignedUploadUrl(
      dto.fileName,
      dto.contentType,
      folder,
    );
  }
      async attachSpecialOrderFile(
    userId: string,
    specialOrderId: string,
    dto: AttachSpecialOrderFileDto,
  ) {
    await this.findOneForCustomer(userId, specialOrderId);

    const expectedPrefix = `special-orders/${specialOrderId}/`;

    if (!dto.objectKey.startsWith(expectedPrefix)) {
      throw new BadRequestException(
        'Invalid attachment object key.',
      );
    }

    const existingAttachment =
      await this.prisma.specialOrderAttachment.findUnique({
        where: {
          specialOrderId_objectKey: {
            specialOrderId,
            objectKey: dto.objectKey,
          },
        },
      });

    if (existingAttachment) {
      throw new BadRequestException(
        'Attachment has already been added to this Special Order.',
      );
    }

    const object = await this.r2Service.headObject(dto.objectKey);

    if (!object) {
      throw new BadRequestException(
        'Uploaded file could not be found in storage.',
      );
    }

    const attachment =
      await this.prisma.specialOrderAttachment.create({
        data: {
          specialOrderId,
          fileName: dto.fileName,
          fileUrl: dto.fileUrl,
          objectKey: dto.objectKey,
          mimeType: dto.mimeType,
          fileSize: dto.fileSize,
        },
      });

    return attachment;
  }
  private generateReferenceNumber(): string {
    const timestamp = Date.now().toString().slice(-10);

    return `SO-${timestamp}`;
  }

  private async createStatusHistory(
    specialOrderId: string,
    statusType: string,
    fromStatus: string | null,
    toStatus: string | null,
    comment?: string,
    changedBy?: string,
  ) {
    return this.prisma.specialOrderStatusHistory.create({
      data: {
        specialOrderId,
        statusType,
        fromStatus,
        toStatus,
        comment,
        changedBy,
      },
    });
  }

  async create(userId: string, dto: CreateSpecialOrderDto) {
  const user = await this.prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      isActive: true,
    },
  });

  if (!user) {
    throw new NotFoundException('User not found.');
  }

  if (!user.isActive) {
    throw new BadRequestException(
      'Your account has been deactivated. Please contact MotoPartNG support.',
    );
  }

  const referenceNumber =
    await this.generateUniqueReferenceNumber();

  const specialOrder = await this.prisma.$transaction(
    async (tx) => {
      const createdOrder = await tx.specialOrder.create({
        data: {
          referenceNumber,

          userId,

          partName: dto.partName,
          partNumber: dto.partNumber,
          partDescription: dto.partDescription,
          quantity: dto.quantity,

          vehicleName: dto.vehicleName,
          vehicleMake: dto.vehicleMake,
          vehicleModel: dto.vehicleModel,
          vehicleYear: dto.vehicleYear,
          chassisNumber: dto.chassisNumber,

          faultDescription: dto.faultDescription,
          additionalInformation: dto.additionalInformation,

          status: SpecialOrderStatus.PENDING,
          paymentStatus:
            SpecialOrderPaymentStatus.NOT_REQUIRED,
          deliveryStatus:
            SpecialOrderDeliveryStatus.NOT_STARTED,
        },
      });

      await tx.specialOrderStatusHistory.create({
        data: {
          specialOrderId: createdOrder.id,
          statusType: 'ORDER',
          fromStatus: null,
          toStatus: SpecialOrderStatus.PENDING,
          comment: 'Special Order created by customer.',
          changedBy: userId,
        },
      });

      await tx.specialOrderMessage.create({
        data: {
          specialOrderId: createdOrder.id,
          senderId: userId,
          senderType: SpecialOrderMessageSender.CUSTOMER,
          message: 'Special Order submitted successfully.',
        },
      });

      return createdOrder;
    },
  );

  return this.findOneForCustomer(userId, specialOrder.id);
}

  private async generateUniqueReferenceNumber(): Promise<string> {
    let referenceNumber: string;
    let exists = true;

    do {
      referenceNumber = this.generateReferenceNumber();

      const existing = await this.prisma.specialOrder.findUnique({
        where: {
          referenceNumber,
        },
        select: {
          id: true,
        },
      });

      exists = !!existing;
    } while (exists);

    return referenceNumber;
  }

  async findMyOrders(userId: string) {
    return this.prisma.specialOrder.findMany({
      where: {
        userId,
      },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        attachments: true,
        messages: {
          orderBy: {
            createdAt: 'asc',
          },
        },
        statusHistory: {
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    });
  }

  async findOneForCustomer(userId: string, id: string) {
    const order = await this.prisma.specialOrder.findFirst({
      where: {
        id,
        userId,
      },
      include: {
        attachments: true,
        messages: {
          orderBy: {
            createdAt: 'asc',
          },
        },
        statusHistory: {
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Special Order not found.');
    }

    return order;
  }

  async addCustomerMessage(
    userId: string,
    id: string,
    dto: SpecialOrderMessageDto,
  ) {
    await this.findOneForCustomer(userId, id);

    return this.prisma.specialOrderMessage.create({
      data: {
        specialOrderId: id,
        senderId: userId,
        senderType: SpecialOrderMessageSender.CUSTOMER,
        message: dto.message,
      },
    });
  }

  async adminFindAll() {
    return this.prisma.specialOrder.findMany({
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            state: true,
            lga: true,
          },
        },
        attachments: true,
        messages: {
          orderBy: {
            createdAt: 'asc',
          },
        },
        statusHistory: {
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    });
  }

  async adminGetOne(id: string) {
    const order = await this.prisma.specialOrder.findUnique({
      where: {
        id,
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            state: true,
            lga: true,
          },
        },
        attachments: true,
        messages: {
          orderBy: {
            createdAt: 'asc',
          },
        },
        statusHistory: {
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Special Order not found.');
    }

    return order;
  }

  async adminApprove(id: string, adminId: string) {
    const order = await this.adminGetOne(id);

    if (order.status !== SpecialOrderStatus.PENDING) {
      throw new BadRequestException(
        `Special Order cannot be approved from ${order.status} status.`,
      );
    }

    const updated = await this.prisma.specialOrder.update({
      where: { id },
      data: {
        status: SpecialOrderStatus.APPROVED,
        approvedAt: new Date(),
      },
    });

    await this.createStatusHistory(
      id,
      'ORDER',
      SpecialOrderStatus.PENDING,
      SpecialOrderStatus.APPROVED,
      'Special Order approved by administrator.',
      adminId,
    );

    await this.prisma.specialOrderMessage.create({
      data: {
        specialOrderId: id,
        senderId: adminId,
        senderType: SpecialOrderMessageSender.ADMIN,
        message: 'Your Special Order has been approved.',
      },
    });

    return updated;
  }

  async adminDecline(
    id: string,
    adminId: string,
    dto: DeclineSpecialOrderDto,
  ) {
    const order = await this.adminGetOne(id);

    if (order.status !== SpecialOrderStatus.PENDING) {
      throw new BadRequestException(
        `Special Order cannot be declined from ${order.status} status.`,
      );
    }

    const updated = await this.prisma.specialOrder.update({
      where: { id },
      data: {
        status: SpecialOrderStatus.DECLINED,
        declineReason: dto.reason,
        declinedAt: new Date(),
      },
    });

    await this.createStatusHistory(
      id,
      'ORDER',
      SpecialOrderStatus.PENDING,
      SpecialOrderStatus.DECLINED,
      dto.reason,
      adminId,
    );

    await this.prisma.specialOrderMessage.create({
      data: {
        specialOrderId: id,
        senderId: adminId,
        senderType: SpecialOrderMessageSender.ADMIN,
        message: dto.reason,
      },
    });

    return updated;
  }

  async adminRequestInformation(
    id: string,
    adminId: string,
    dto: RequestInformationDto,
  ) {
    const order = await this.adminGetOne(id);

    if (
      order.status !== SpecialOrderStatus.PENDING &&
      order.status !== SpecialOrderStatus.INFORMATION_REQUIRED
    ) {
      throw new BadRequestException(
        `Information cannot be requested from ${order.status} status.`,
      );
    }

    const fromStatus = order.status;

    const updated = await this.prisma.specialOrder.update({
      where: { id },
      data: {
        status: SpecialOrderStatus.INFORMATION_REQUIRED,
      },
    });

   await this.createStatusHistory(
     id,
     'ORDER',
     fromStatus,
     SpecialOrderStatus.INFORMATION_REQUIRED,
     dto.message,
     adminId,
    );

    await this.prisma.specialOrderMessage.create({
      data: {
        specialOrderId: id,
        senderId: adminId,
        senderType: SpecialOrderMessageSender.ADMIN,
        message: dto.message,
      },
    });

    return updated;
  }

  async confirmByCustomer(
  userId: string,
  specialOrderId: string,
  dto: ConfirmSpecialOrderDto,
) {
  const specialOrder = await this.prisma.specialOrder.findFirst({
    where: {
      id: specialOrderId,
      userId,
    },
  });

  if (!specialOrder) {
    throw new NotFoundException('Special Order not found.');
  }

  if (specialOrder.status !== SpecialOrderStatus.APPROVED) {
    throw new BadRequestException(
      `Special Order cannot be confirmed from status ${specialOrder.status}.`,
    );
  }

  const paymentStatus =
    dto.paymentMethod === SpecialOrderPaymentMethod.PAY_ON_DELIVERY
      ? SpecialOrderPaymentStatus.PAY_ON_DELIVERY
      : SpecialOrderPaymentStatus.PENDING;

  const confirmedAt = new Date();

  await this.prisma.$transaction(async (tx) => {
    await tx.specialOrder.update({
      where: {
        id: specialOrderId,
      },
      data: {
        status: SpecialOrderStatus.CONFIRMED,
        paymentMethod: dto.paymentMethod,
        paymentStatus,
        confirmedAt,
      },
    });

    await tx.specialOrderStatusHistory.create({
      data: {
        specialOrderId,
        statusType: 'ORDER',
        fromStatus: SpecialOrderStatus.APPROVED,
        toStatus: SpecialOrderStatus.CONFIRMED,
        comment:
          dto.paymentMethod === SpecialOrderPaymentMethod.PAY_ON_DELIVERY
            ? 'Special Order confirmed by customer. Payment method: Pay on Delivery.'
            : 'Special Order confirmed by customer. Payment method: Pay Immediately.',
        changedBy: userId,
      },
    });

    await tx.specialOrderMessage.create({
      data: {
        specialOrderId,
        senderId: userId,
        senderType: SpecialOrderMessageSender.CUSTOMER,
        message:
          dto.paymentMethod === SpecialOrderPaymentMethod.PAY_ON_DELIVERY
            ? 'Special Order confirmed by customer. Payment method: Pay on Delivery.'
            : 'Special Order confirmed by customer. Payment method: Pay Immediately.',
      },
    });
  });

  return this.findOneForCustomer(userId, specialOrderId);
}
}