import { Component, OnInit } from '@angular/core';
import {Location} from '@angular/common';
import {ActivatedRoute, Router} from '@angular/router';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { UtilService } from 'src/app/services/util.service';

@Component({
  selector: 'app-form-paquete',
  templateUrl: './form-paquete.page.html',
  styleUrls: ['./form-paquete.page.scss'],
})
export class FormPaquetePage implements OnInit {

  constructor(private location: Location,
     private router: Router,
     private activatedRoute:ActivatedRoute,
     private builder:UntypedFormBuilder,
     private utilService:UtilService
     ) { }
  addressFromId;
  addressToId;
  dataFormGroup: UntypedFormGroup;

  ngOnInit() {
    this.loadAddress();
    this.dataFormGroup = this.builder.group
    (
      {
        personalized : [, Validators.required],
        length : [, [Validators.required,Validators.min(0.01)]],
        width : [, [Validators.required,Validators.min(0.01)]],
        height : [, [Validators.required,Validators.min(0.01)]],
        weight : [, [Validators.required,Validators.min(0.01) ]],

        amount : [, [Validators.required,Validators.min(1)]],
      }
      );
  }

  goBack(){
    this.location.back();
  }

  ionViewWillEnter()
  {
    this.loadAddress();
  }

  loadAddress()
  {
    this.addressFromId = this.activatedRoute.snapshot.paramMap.get('from');
    this.addressToId = this.activatedRoute.snapshot.paramMap.get('to');
    console.log(this.addressFromId);
    console.log(this.addressToId);
  }
  gotoFormPaqueterias(){
    console.log(this.dataFormGroup.value);
    if(this.dataFormGroup.valid)
    {
      let json = JSON.stringify(this.dataFormGroup.value);
      this.router.navigate([`form-paqueterias`,this.addressFromId,this.addressToId,json]);
    }else{
      this.utilService.presentToast("Por favor, llena todos los campos");
    }

  }
}
