import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ModalPoliticsPageRoutingModule } from './modal-politics-routing.module';

import { ModalPoliticsPage } from './modal-politics.page';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ModalPoliticsPageRoutingModule,
    TranslateModule
  ],
  declarations: [ModalPoliticsPage]
})
export class ModalPoliticsPageModule {}
