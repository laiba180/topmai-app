import { Component, OnInit } from '@angular/core';
import { NavController, NavParams, ModalController, Platform } from '@ionic/angular';
// import { SafeArea } from '@aashu-dubey/capacitor-statusbar-safe-area';
import { DomSanitizer } from "@angular/platform-browser";
import { SafeArea } from '@aashu-dubey/capacitor-statusbar-safe-area';

@Component({
  selector: 'app-modal-politics',
  templateUrl: './modal-politics.page.html',
  styleUrls: ['./modal-politics.page.scss'],
})
export class ModalPoliticsPage implements OnInit {

	index = 0;
	urlPolitics: any;

  constructor(
  	public modalController: ModalController,
  	private navparam: NavParams,
  	private platform: Platform,
  	private sanitizer: DomSanitizer
  ) {
  	this.index = this.navparam.get('index');
  }

  ngOnInit() {
  	this.platform.ready().then(async () => {
      // const insets = await SafeArea.getSafeAreaInsets();
      // document.getElementById('canceltopSwipe').style.marginTop = insets.top.toString() + 'px';
    });

    if (this.index == 1) {
    	this.urlPolitics = this.sanitizer.bypassSecurityTrustResourceUrl('https://topmai.app/politics');
    } else {
    	this.urlPolitics = this.sanitizer.bypassSecurityTrustResourceUrl('https://topmai.app/terms');
    }
  }

  close(){
    this.modalController.dismiss();
  }
  ngAfterViewInit() {
 

  }

}
