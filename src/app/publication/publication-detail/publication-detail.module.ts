import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { PublicationDetailPageRoutingModule } from './publication-detail-routing.module';

import { PublicationDetailPage } from './publication-detail.page';

import { StaratingModule } from '../../modules/starating/starating.module';

import { VerticalModule } from '../../modules/vertical/vertical.module';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    VerticalModule,
    PublicationDetailPageRoutingModule,
    ReactiveFormsModule,
    StaratingModule,
    TranslateModule
  ],
  declarations: [PublicationDetailPage],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class PublicationDetailPageModule { }
