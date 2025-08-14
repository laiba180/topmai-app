import { Component, OnInit } from '@angular/core';
import { NavParams, PopoverController } from '@ionic/angular';
import { CartService } from 'src/app/services/cart.service';


@Component({
  selector: 'app-popup-cart',
  templateUrl: './popup-cart.page.html',
  styleUrls: ['./popup-cart.page.scss'],
})
export class PopupCartPage implements OnInit {
  id: string = '';
  vaciarActive: boolean = false;
  seleccionarActive: boolean = false;
  quitarActive: boolean = false;
  pagarActive: boolean = false;
  seleccionados: any = []
  response : string = 'exito';

  constructor(
    private navParams: NavParams,
    private cartService: CartService,
    public popoverController: PopoverController) { }

    ClosePopover() {
      this.popoverController.dismiss(0,this.response,'');
    }

  ngOnInit() {
    this.id = this.navParams.get('id');
    this.seleccionados = this.navParams.get('data');
    console.log(this.id);
  }

  vaciarCarritoActive(){
    if (this.vaciarActive == false) {
      this.vaciarActive = true;
    } else {
      this.vaciarActive = false;
    }
  }

  vaciarCarrito(){

  }

  seleccionarPublicacionActive(){
    if (this.seleccionarActive == false) {
      this.seleccionarActive = true;
    } else {
      this.seleccionarActive = false;
    }
  }

  elegirActive(num: number){
    var data = {"data": num};
    this.popoverController.dismiss(data,this.response,'');
  }

  quitarSeleccionadosActive(){
    if (this.quitarActive == false) {
      this.quitarActive = true;
    } else {
      this.quitarActive = false;
    }
  }

  quitarSeleccionados(){

  }

  pagarSeleccionadosActive(){
    if (this.pagarActive == false) {
      this.pagarActive = true;
    } else {
      this.pagarActive = false;
    }
  }

  pagarSeleccionados(){

  }

}
