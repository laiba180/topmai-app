import { Component, OnInit } from '@angular/core';
import { ModalController, NavParams } from '@ionic/angular';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-status-withdraw',
  templateUrl: './status-withdraw.page.html',
  styleUrls: ['./status-withdraw.page.scss'],
  providers: [DatePipe]

})
export class StatusWithdrawPage implements OnInit {

  price: string = '0';
  viewAccount = {
    numero: '',
    alias: ''
  }
  estimatedDate: string;

  constructor(
  	private modalController: ModalController,
    public navParam: NavParams,
    private datePipe: DatePipe
  ) { 
    this.price = navParam.get('price');
    this.viewAccount = navParam.get('account');
  }

  ngOnInit() {
    this.calculateEstimatedDate();

  }
  calculateEstimatedDate() {
    const today = new Date();
    const estimated = new Date(today);
    estimated.setDate(today.getDate() + 2);
    this.estimatedDate = this.datePipe.transform(estimated, 'dd/MM/yy'); // Formatear la fecha
  }
  dismiss() {
    // using the injected ModalController this page
    // can "dismiss" itself and optionally pass back data
    this.modalController.dismiss({
      dismissed: false
    });
  }


  backMain(){
    this.modalController.dismiss({
      dismissed: true
    });
  }

}
