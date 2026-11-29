import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import * as dotenv from 'dotenv';
import { AdminTaxonomyModule } from './admin-taxonomy/admin-taxonomy.module';
import { GeneralTaxonomyModule } from './general-taxonomy/general-taxonomy.module';
import { VendorOnboardingModule } from './vendor-taxonomy/vendor-taxonomy.module';
import { ShopModule } from './shop/shop.module';
import { VendorProfileModule } from './vendor-profile/vendor-profile.module';
import { AdminAnalyticsModule } from './admin-analytics/admin-analytics.module';
import { AdminVendorsVerificationModule } from './admin-vendors-verification/admin-vendors.module';
import { PublicModule } from './public/public.module';
import { FeedbackModule } from './feedbacks/feedback.module';
import { FeaturedModule } from './admin-featuring/featured.module';
import { MarketAdminModule } from './market-admin/marketadmin.module';
import { StorageModule } from './storage/storage.module';
import { AdminUsersModule } from './admin-users/admin-users.module';
import { SpecialOrdersModule } from './special-orders/special-orders.module';
import { AdminSpecialOrdersModule } from './admin-special-orders/admin-special-orders.module';
import { CartModule } from './cart/cart.module';
import { OrdersModule } from './orders/orders.module';
import { PaymentsModule } from "./payments/payments.module";

dotenv.config();

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    AuthModule,
    AdminTaxonomyModule,
    GeneralTaxonomyModule,
    VendorProfileModule,
    VendorOnboardingModule,
    ShopModule,
    AdminAnalyticsModule,
    AdminVendorsVerificationModule,
    PublicModule,
    FeedbackModule,
    FeaturedModule,
    StorageModule,
    AdminUsersModule,
    SpecialOrdersModule,
    MarketAdminModule,
    AdminSpecialOrdersModule,
    CartModule,
    OrdersModule,
    PaymentsModule,
  ],
})
export class AppModule {}