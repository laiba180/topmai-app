import { Component, OnInit } from '@angular/core';
import { NavParams } from '@ionic/angular';

@Component({
  selector: 'app-popover-coments',
  templateUrl: './popover-coments.page.html',
  styleUrls: ['./popover-coments.page.scss'],
})
export class PopoverComentsPage implements OnInit {

  data: any = [];

  constructor(private navParams: NavParams,) { }

  ngOnInit() {
    this.data = this.navParams.get('data');
    console.log(this.data);
  }

}
