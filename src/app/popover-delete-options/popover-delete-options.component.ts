import { Component, Input,OnInit } from '@angular/core';
import { PopoverController } from '@ionic/angular';

@Component({
  selector: 'app-popover-delete-options',
  templateUrl: './popover-delete-options.component.html',
  styleUrls: ['./popover-delete-options.component.scss'],
})
export class PopoverDeleteOptionsComponent implements OnInit{

  @Input() message: any;
  id:any=localStorage.getItem('uid');
  isMe:boolean=false;
  constructor(private popoverCtrl: PopoverController) {

  }
  ngOnInit() {
    if (this.message) {
      this.isMe = this.message.FromId === this.id;
    }
  }

  deleteForMe() {
    this.popoverCtrl.dismiss({ action: 'deleteForMe', message: this.message });
  }

  deleteForAll() {
    this.popoverCtrl.dismiss({ action: 'deleteForAll', message: this.message });
  }

  cancel() {
    this.popoverCtrl.dismiss();
  }
}
