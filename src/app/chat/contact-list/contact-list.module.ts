import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ContactListPageRoutingModule } from './contact-list-routing.module';

import { ContactListPage } from './contact-list.page';
import { MapToIterable } from './util';
import { MyFilterPipe } from './util';

import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ContactListPageRoutingModule,
    TranslateModule
  ],
  exports:[
  	MapToIterable,
    MyFilterPipe
  ],
  declarations: [ContactListPage, MapToIterable, MyFilterPipe]
})
export class ContactListPageModule {}
