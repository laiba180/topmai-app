import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { MyPublicationsPageRoutingModule } from './my-publications-routing.module';

import { MyPublicationsPage } from './my-publications.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MyPublicationsPageRoutingModule
  ],
  declarations: [MyPublicationsPage]
})
export class MyPublicationsPageModule {}
