import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PopoverController } from '@ionic/angular';

@Component({
  selector: 'app-options-contact',
  templateUrl: './options-contact.page.html',
  styleUrls: ['./options-contact.page.scss'],
})
export class OptionsContactPage implements OnInit {

  constructor(
  	private router: Router, 
  	private popover: PopoverController
  ) { }

  ngOnInit() {
  }

  codeQR(){
  	this.popover.dismiss(0);
  	this.router.navigate(['qr-generate']);
  }

  addContact(){
    this.popover.dismiss(0);
    this.router.navigate(['chat/contact-list/register']);
  }

}
