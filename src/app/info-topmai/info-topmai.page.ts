import { SafeArea } from '@aashu-dubey/capacitor-statusbar-safe-area';
import { Component, OnInit } from '@angular/core';
import { App } from '@capacitor/app';
import { ModalController, Platform } from '@ionic/angular';
// import { SafeArea } from '@aashu-dubey/capacitor-statusbar-safe-area';

@Component({
  selector: 'app-info-topmai',
  templateUrl: './info-topmai.page.html',
  styleUrls: ['./info-topmai.page.scss'],
})
export class InfoTopmaiPage implements OnInit {

  versionApp: any = '0.0.9';

  constructor(
    public modalController: ModalController,
    private platform: Platform,
  ) { }

  async ngOnInit() {
    await this.platform.ready();
    const { version } = await App.getInfo();
    this.versionApp = version;
  }

  close() {
    this.modalController.dismiss();
  }
  ngAfterViewInit() {
    

  }
}
