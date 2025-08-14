import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-popup-recharges',
  templateUrl: './popup-recharges.page.html',
  styleUrls: ['./popup-recharges.page.scss'],
})
export class PopupRechargesPage implements OnInit {

  amount: number = 0;

  constructor() { }

  ngOnInit() {
  }

  onInputChange(inputEvent: any){
    console.log(this.amount);
  }

}
