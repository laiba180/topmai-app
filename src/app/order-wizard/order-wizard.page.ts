import { Component, OnInit } from '@angular/core';
import {Location} from '@angular/common';
import {Router} from '@angular/router';
import { UntypedFormGroup, UntypedFormBuilder, Validators, FormControl } from '@angular/forms';
import { PublicationService } from '../services/publication.service';
import { UtilService } from '../services/util.service';
import { ModalController } from '@ionic/angular';
import { ConfirmationPopoverPage } from '../about-me/confirmation-popover/confirmation-popover.page';

@Component({
  selector: 'app-order-wizard',
  templateUrl: './order-wizard.page.html',
  styleUrls: ['./order-wizard.page.scss'],
})
export class OrderWizardPage implements OnInit {

   addressFromGroup: UntypedFormGroup;
   addressToGroup: UntypedFormGroup;
   address;
   selectedValue: any;
   showDir = false;
   states: string[];

  constructor(private location: Location, private router: Router,private builder: UntypedFormBuilder
    ,private modalController: ModalController
    ,private service:PublicationService,private util:UtilService) { }

  ngOnInit()
  {

        this.getAdress();
        this.addressFromGroup = this.builder.group
        (
          {
            id : ['', Validators.required],
            street : ['', Validators.required],
            number : [0, Validators.required],
            postalCode : ['', Validators.required],

            departmentNumber : [0, Validators.required],

            city : ['', Validators.required],
            province : ['', Validators.required],
            land : ['', Validators.required],

            name : ['', Validators.required],
            lastName : ['', Validators.required],
            phone : ['', Validators.required],
            mail : ['', Validators.required]

          }
          );

          this.addressToGroup = this.builder.group
          (
            {
              id : ['', Validators.required],
              street : ['', Validators.required],
              number : [0, Validators.required],
              postalCode : ['', Validators.required],

              departmentNumber : [0, Validators.required],

              city : ['', Validators.required],
              province : ['', Validators.required],
              name : ['', Validators.required],
              lastName : ['', Validators.required],
              phone : ['', Validators.required],
              mail : ['', Validators.required]

            }
            );


  }

  goBack(){
    this.location.back();
  }

  async presentModal() {
    const modal = await this.modalController.create({
      component: ConfirmationPopoverPage,
    });
    modal.onDidDismiss().then((data) => {
      if (data.data.dismissed) {
        let id = localStorage.getItem('uid');
        let data = {
          id: id
        }
        this.service.getAddress(data).subscribe((res: any) => {
          this.address = res;
          this.selectedValue = this.address[this.address.length - 1].id;
        }, error => {
          this.util.presentToast(error?.error?.error);
        });
      } else {
        this.selectedValue = '';
      }
    });
    return await modal.present();
  }
  ionViewWillEnter()
  {
    this.getAdress();
  }

  selectDir($event,option){
    console.log($event.detail.value);
    this.selectedValue = $event.detail.value;
    if(this.selectedValue == 'add'){
      this.presentModal();
    }

    let data = {
      id: this.selectedValue
    }
    this.service.getAddressById(data).subscribe(
      (res) => {
        console.log(res);
        if(option == 'from'){
        this.addressFromGroup.patchValue(res);
        }else{
          this.addressToGroup.patchValue(res);
        }

      }
    );

  }
  getAdress(){
    let id = localStorage.getItem('uid');
    let data = {
      id: id
    }
    console.log(data);
    this.service.getAddress(data).subscribe((res: any) => {
      this.address = res;
      for (var i = 0; i < this.address.length; ++i) {
        //this.address.direction =
        if (this.address[i].active) {
          this.selectedValue = this.address[i].id;
        }
      }
      console.log(this.address);
      if (this.address.length == 0) {
        this.showDir = true;
      }
    }, error => {
      this.util.presentToast(error?.error?.error);
    });
  }



   gotoFormPaquete()
   {
     console.log(this.addressFromGroup.value);
      console.log(this.addressToGroup.value);
      if(this.addressFromGroup.value.id == '' || this.addressToGroup.value.id == ''){
        this.util.presentToast('Por favor seleccione una dirección');
        return;
       }
       if(this.addressFromGroup.value.id == this.addressToGroup.value.id){
        this.util.presentToast('La direcciones de origen y destino no pueden ser iguales');
        return;
        }

      this.router.navigate([`form-paquete`,this.addressFromGroup.value.id,this.addressToGroup.value.id]);
  }
}
