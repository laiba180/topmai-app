import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ConfirmationPopoverPageRoutingModule } from './confirmation-popover-routing.module';

import { ConfirmationPopoverPage } from './confirmation-popover.page';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    ConfirmationPopoverPageRoutingModule,
    TranslateModule
  ],
  declarations: [ConfirmationPopoverPage]
})
export class ConfirmationPopoverPageModule {}
