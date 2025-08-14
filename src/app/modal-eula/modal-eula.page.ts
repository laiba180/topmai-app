import { Component, OnInit } from '@angular/core';
import { NavController, NavParams, ModalController, Platform } from '@ionic/angular';

@Component({
  selector: 'app-modal-eula',
  templateUrl: './modal-eula.page.html',
  styleUrls: ['./modal-eula.page.scss'],
})
export class ModalEulaPage implements OnInit {

  constructor(
  	public modalController: ModalController,
  ) { }

  ngOnInit() {
  }

  acceptTerms(){
  	localStorage.setItem('EULATERMS', 'YES'); 
  	this.modalController.dismiss(); 
  }

  close(){
    this.modalController.dismiss();
  }

}
