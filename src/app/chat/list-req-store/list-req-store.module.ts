import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ListReqStorePageRoutingModule } from './list-req-store-routing.module';

import { ListReqStorePage } from './list-req-store.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ListReqStorePageRoutingModule
  ],
  declarations: [ListReqStorePage]
})
export class ListReqStorePageModule {}
