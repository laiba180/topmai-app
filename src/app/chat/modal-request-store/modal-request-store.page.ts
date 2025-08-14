import { Component, OnInit } from '@angular/core';
import { ModalController, NavParams } from '@ionic/angular';

@Component({
  selector: 'app-modal-request-store',
  templateUrl: './modal-request-store.page.html',
  styleUrls: ['./modal-request-store.page.scss'],
})
export class ModalRequestStorePage implements OnInit {

  data: any;

  constructor(
    private modalController: ModalController,
    private nav: NavParams
  ) { 
    this.data = nav.get('data');
    console.log(this.data);
  }

  ngOnInit() {
  }

  dismiss() {
    // using the injected ModalController this page
    // can "dismiss" itself and optionally pass back data
    this.modalController.dismiss({
      dismissed: false
    });
  }

}
