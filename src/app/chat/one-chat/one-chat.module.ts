import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { OneChatPageRoutingModule } from './one-chat-routing.module';

import { OneChatPage } from './one-chat.page';
import { HighlightPipe } from '../../shared/pipes/highlight.pipe';
import { FormatDatePipe } from '../../shared/pipes/format-date.pipe';
import { TranslateModule } from '@ngx-translate/core';
import { PickerModule } from '@ctrl/ngx-emoji-mart';
import { AudioPlayerComponent } from './audio-player/audio-player.component';
import { SafeUrlPipe } from '../../shared/pipes/safe-url.pipe';
import { PdfThumbnailComponent } from './pdf-thumbnail/pdf-thumbnail.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    OneChatPageRoutingModule,
    TranslateModule,
    PickerModule,
    AudioPlayerComponent
  ],
  exports: [
    HighlightPipe,
    SafeUrlPipe,
    AudioPlayerComponent,
    PdfThumbnailComponent
  ],
  declarations: [OneChatPage, HighlightPipe,SafeUrlPipe, FormatDatePipe,PdfThumbnailComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class OneChatPageModule { }
