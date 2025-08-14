import { Component, OnInit } from '@angular/core';
import {Location} from '@angular/common';
import {ActivatedRoute, Router} from '@angular/router';
import { ApiService } from 'src/app/services/api.service';
import { UtilService } from 'src/app/services/util.service';
import { PublicationService } from 'src/app/services/publication.service';

@Component({
  selector: 'app-form-paqueterias',
  templateUrl: './form-paqueterias.page.html',
  styleUrls: ['./form-paqueterias.page.scss'],
})
export class FormPaqueteriasPage implements OnInit {

  constructor(private location: Location,
     private router: Router,
     private activatedRoute:ActivatedRoute,
     private api:ApiService,
     private utilService:UtilService,
     private publicationService:PublicationService

     ) { }
  addressFromId;
  addressToId;
  data;
  provider: string = "DHL";
  ngOnInit()
  {

    this.loadAddress();

  }

  ionViewWillEnter()
  {
    this.loadAddress();
  }

  loadAddress()
  {
    this.addressFromId = this.activatedRoute.snapshot.paramMap.get('from');
    this.addressToId = this.activatedRoute.snapshot.paramMap.get('to');
    this.data = JSON.parse(this.activatedRoute.snapshot.paramMap.get('data'));


  }

  sendShippment()
  {
    let uid = localStorage.getItem("uid");
    let profileId = localStorage.getItem("uid");
    if(profileId == null){
      this.utilService.presentToast("Debe completar el perfil para realizar un envío");
      return;
    }

    let json =
    {
      "addressFromId": this.addressFromId,
      "addressToId": this.addressToId,
      "width": this.data.width,
      "height": this.data.height,
      "length": this.data.length,
      "weight": this.data.weight,
      "amount": this.data.amount,
      "personalized": this.data.personalized,
      "providerName": this.provider,
      "profileId" : profileId,
    };
    console.log(json);
    this.api.createShippment(json).subscribe(
      (data) => {
        console.log(data);
        this.utilService.presentToast("Solicitud de envío realizada correctamente");
        this.router.navigate(['/chat/chat-list']);
      }
    );

  }
  goBack(){
    this.location.back();
  }
}
