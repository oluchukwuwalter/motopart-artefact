import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  SpecialOrderMessageSender,
  SpecialOrderStatus,
} from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { DeclineSpecialOrderDto } from '../special-orders/dto/decline-special-order.dto';
import { RequestInformationDto } from '../special-orders/dto/request-information.dto';

@Injectable()
export class AdminSpecialOrdersService {
  constructor(private readonly prisma: PrismaService) {}

  private async createStatusHistory(
    specialOrderId: string,
    fromStatus: string | null,
    toStatus: string | null,
    comment?: string,
    changedBy?: string,
  ) {
    return this.prisma.specialOrderStatusHistory.create({
      data: {
        specialOrderId,
        statusType: 'ORDER',
        fromStatus,
        toStatus,
        comment,
        changedBy,
      },
    });
  }

  async findAll() {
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

  async getSummary() {
    const [
      total,
      pending,
      informationRequired,
      approved,
      declined,
      confirmed,
      cancelled,
      completed,
    ] = await Promise.all([
      this.prisma.specialOrder.count(),

      this.prisma.specialOrder.count({
        where: {
          status: SpecialOrderStatus.PENDING,
        },
      }),

      this.prisma.specialOrder.count({
        where: {
          status: SpecialOrderStatus.INFORMATION_REQUIRED,
        },
      }),

      this.prisma.specialOrder.count({
        where: {
          status: SpecialOrderStatus.APPROVED,
        },
      }),

      this.prisma.specialOrder.count({
        where: {
          status: SpecialOrderStatus.DECLINED,
        },
      }),

      this.prisma.specialOrder.count({
        where: {
          status: SpecialOrderStatus.CONFIRMED,
        },
      }),

      this.prisma.specialOrder.count({
        where: {
          status: SpecialOrderStatus.CANCELLED,
        },
      }),

      this.prisma.specialOrder.count({
        where: {
          status: SpecialOrderStatus.COMPLETED,
        },
      }),
    ]);

    return {
      total,
      pending,
      informationRequired,
      approved,
      declined,
      confirmed,
      cancelled,
      completed,
    };
  }

  async getOne(id: string) {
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

  async approve(id: string, adminId: string) {
    const order = await this.getOne(id);

    /*
     * An administrator can approve:
     *
     * PENDING
     *      -> APPROVED
     *
     * INFORMATION_REQUIRED
     *      -> APPROVED
     *
     * The second path is required after the customer has
     * supplied the additional information requested by admin.
     */
    if (
      order.status !== SpecialOrderStatus.PENDING &&
      order.status !== SpecialOrderStatus.INFORMATION_REQUIRED
    ) {
      throw new BadRequestException(
        `Special Order cannot be approved from ${order.status} status.`,
      );
    }

    const fromStatus = order.status;

    const updated = await this.prisma.specialOrder.update({
      where: {
        id,
      },
      data: {
        status: SpecialOrderStatus.APPROVED,
        approvedAt: new Date(),
      },
    });

    await this.createStatusHistory(
      id,
      fromStatus,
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

  async decline(
    id: string,
    adminId: string,
    dto: DeclineSpecialOrderDto,
  ) {
    const order = await this.getOne(id);

    /*
     * Decline is currently allowed only from PENDING.
     *
     * If you later want admin to be able to decline after
     * INFORMATION_REQUIRED, this transition can be expanded.
     */
    if (order.status !== SpecialOrderStatus.PENDING) {
      throw new BadRequestException(
        `Special Order cannot be declined from ${order.status} status.`,
      );
    }

    const fromStatus = order.status;

    const updated = await this.prisma.specialOrder.update({
      where: {
        id,
      },
      data: {
        status: SpecialOrderStatus.DECLINED,
        declineReason: dto.reason,
        declinedAt: new Date(),
      },
    });

    await this.createStatusHistory(
      id,
      fromStatus,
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

  async requestInformation(
    id: string,
    adminId: string,
    dto: RequestInformationDto,
  ) {
    const order = await this.getOne(id);

    /*
     * Information can be requested:
     *
     * PENDING
     *      -> INFORMATION_REQUIRED
     *
     * INFORMATION_REQUIRED
     *      -> INFORMATION_REQUIRED
     *
     * The second path allows admin to ask for clarification
     * again after the customer responds.
     */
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
      where: {
        id,
      },
      data: {
        status: SpecialOrderStatus.INFORMATION_REQUIRED,
      },
    });

    await this.createStatusHistory(
      id,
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
}