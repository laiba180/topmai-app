import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { DiscovertwoPageRoutingModule } from './discovertwo-routing.module';

import { DiscovertwoPage } from './discovertwo.page';

import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    DiscovertwoPageRoutingModule,
    TranslateModule
  ],
  declarations: [DiscovertwoPage]
})
export class DiscovertwoPageModule {}
