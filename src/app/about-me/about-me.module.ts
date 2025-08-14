import { NgModule } from '@angular/core';

import { CommonModule } from '@angular/common';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { AboutMePageRoutingModule } from './about-me-routing.module';

import { AboutMePage } from './about-me.page';

import { ItemsListComponent } from './items-list/items-list.component';

import { VerticalModule } from '../modules/vertical/vertical.module';

import { TranslateModule } from '@ngx-translate/core';

import { ProtectionModalComponent } from './modals/protection-modal/protection-modal.component';
import { RulesModalComponent } from './modals/rules-modal/rules-modal.component';


@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    AboutMePageRoutingModule,
    VerticalModule,
    TranslateModule

  ],
  declarations: [AboutMePage, ItemsListComponent, ProtectionModalComponent, RulesModalComponent]
})
export class AboutMePageModule { }
