import { Component, OnInit } from '@angular/core';
import { NavParams } from '@ionic/angular';

@Component({
  selector: 'app-popover-likes',
  templateUrl: './popover-likes.page.html',
  styleUrls: ['./popover-likes.page.scss'],
})
export class PopoverLikesPage implements OnInit {
  
  data: any = [];

  constructor(private navParams: NavParams,) { }

  ngOnInit() {
    this.data = this.navParams.get('data');
    console.log(this.data);
  }

}
