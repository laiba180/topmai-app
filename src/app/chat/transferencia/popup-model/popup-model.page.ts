import { Component, OnInit } from '@angular/core';
import {ModalController} from '@ionic/angular';
import { ApiService } from "../../../services/api.service"
import { UtilService } from '../../../services/util.service';
import { Location } from '@angular/common';

@Component({
  selector: 'app-popup-model',
  templateUrl: './popup-model.page.html',
  styleUrls: ['./popup-model.page.scss'],
})
export class PopupModelPage implements OnInit {

  codeGenerate = '';
  infoperfiltoview: any;
  imageProfile:any = '';
  uid: any;
  margin: number = 2;

  constructor(
    private util: UtilService,
    public api: ApiService,
    private location: Location,
    public modalController: ModalController
  ) {
  }

  ngOnInit() {
    this.uid = localStorage.getItem('uid');
    if (this.uid) {
      this.codeGenerate = this.uid;
    }
    this.funcionverificarperfil();
  }

  funcionverificarperfil(){
    let profile = JSON.parse(localStorage.getItem('UserProfile'));

    if(profile!=null&&profile!='undefined')
    {
      this.infoperfiltoview=profile;
      this.imageProfile = profile.UrlImage;
      this.infoperfiltoview.country = profile.Land;
    }
  }

  dismiss() {
    this.modalController.dismiss({
      dismissed: true
    });
  }

}
