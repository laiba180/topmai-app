import { Component, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { Router } from "@angular/router";
import { ApiService } from "./../service/api.service"
import { UtilService } from '../service/util.service';
import { HttpClient } from '@angular/common/http';
import { FormGroup, FormBuilder, Validators, FormControl } from '@angular/forms';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { SafeResourceUrl, DomSanitizer } from '@angular/platform-browser';
import { ImageService } from '../services/image.service';
import { Image } from '../models/image.model';

declare var google;

@Component({
  selector: 'app-confirm-register',
  templateUrl: './confirm-register.page.html',
  styleUrls: ['./confirm-register.page.scss'],
})
export class ConfirmRegisterPage implements OnInit {

 tieneperfil: any;
  generos: any;
  paises: any;
  crear_nombre: any;
  crear_apellido: any;
  crear_sexo: any;
  crear_pais: any;
  crear_nacimiento: any;
  uid: string;
  crear_id_imagen: any;
  logincon: any;
  loginvalor: any;
  loginuser: any;
  inputparaescribirnumero: any;
  crear_celular: any;
  infoperfiltoview: any;
  imageProfile: any = null;
  languages: any;
  perfil : any;
  dataAddress: any = {
    street: '',
    number: 0,
    departmentNumber: 0
  }
  public registerUserForm: FormGroup;
  formErrors = {
    'name': '',
    'lastName': '',
    'phone': '',
    'genderId': '',
    'land': '', 
    'address': '', 
    'birthDate': '',
    'lenguages1': '',
    'description': '',
    'postalCode': '',
    'city': '',
    'state': ''
  };

  codes: any = [];
  public ciudades: any = [];
  public directions: any = [];

  constructor(
  private util: UtilService,
  public api: ApiService,
  public modalController: ModalController,
  private router: Router,
  public httpClient: HttpClient,
  private builder: FormBuilder,
  private sanitizer: DomSanitizer,
  private imageService: ImageService
  ){

    this.uid=localStorage.getItem('uid');
    this.logincon=localStorage.getItem('logincon');
    this.loginvalor=localStorage.getItem('loginvalor');
    this.loginuser = localStorage.getItem('loginuserInfo');

    this.registerUserForm = this.builder.group({
      name: [null, [Validators.required, Validators.minLength(3)]],
      lastName: [null, [Validators.required, Validators.minLength(3)]],
      countryId: [null],
      latitude: [null],
      longitude: [null],
      code_dial: ['+52'],
      phone: [ null , [Validators.required]],
      genderId: [null, [Validators.required]],
      id: [this.uid, [Validators.required]],
      imageId: [null],
      birthDate: [null, [Validators.required]],
      postalCode: [null, [Validators.required]],
      city: [null, [Validators.required]],
      state: [null, [Validators.required]],
      land: [null],
      check: [false]
    });

    if(this.logincon=='phone'){
      this.registerUserForm.patchValue({ phone: this.loginvalor });
    }

    if (this.loginuser) {
      let user = JSON.parse(this.loginuser);
      this.registerUserForm.patchValue({ name: user.name });
      this.registerUserForm.patchValue({ lastName: user.lastName });
      this.imageProfile = user.imagen;
      if (this.imageProfile) {
        this.imageService.create(this.imageProfile).subscribe(i => {
          let idImage = i.value;
          this.registerUserForm.patchValue({imageId: idImage});
        }, error => {
        }); 
      }
    }
      
    this.registerUserForm.valueChanges.subscribe(data => this.onValueChanged(data));
    this.onValueChanged();
	
	var data={}
    this.api.countries(data).subscribe((res: any ) =>{
      console.log('res',res);
      this.paises=res;
    });

    this.api.genders(data).subscribe((res: any ) =>{
      console.log('res',res);
      this.generos=res;
    });

  }

  ngOnInit() {
    this.getCodes();
  }

  getCodes(){
    this.httpClient.get('assets/codes.json')
    .subscribe((res: any) => {
      this.codes = res;

      let code = localStorage.getItem('codeTopmai');
      if (code) {
        this.registerUserForm.patchValue({ code_dial: code });
      } else {
        this.registerUserForm.patchValue({ code_dial: '+52' });
      }
    });
  }

  updateSearchResults(){
    let geocoder = new google.maps.Geocoder();
    let that = this;
    geocoder.geocode({ 'address': this.registerUserForm.value.postalCode}, (results, status)=> {
        that.ciudades = []; 
        that.directions = [];
        if (results) {    
          if (results.length == 1) {
            for (var i = 0; i < results[0].address_components.length; ++i) {
              if (results[0].address_components[i].types[0] == "locality") {
                that.registerUserForm.patchValue({city: results[0].address_components[i].long_name}); 
              }
              if (results[0].address_components[i].types[0] == "administrative_area_level_1") {
                that.registerUserForm.patchValue({state: results[0].address_components[i].long_name}); 
              }

              if (results[0].address_components[i].types[0] == "country") {
                that.registerUserForm.patchValue({land: results[0].address_components[i].long_name});
              }
            }
            that.registerUserForm.patchValue({latitude: results[0].geometry.location.lat()}); 
            that.registerUserForm.patchValue({longitude: results[0].geometry.location.lng()}); 
          } else {
            for (var i = 0; i < results.length; ++i) {
              for (var j = 0; j < results[i].address_components.length; ++j) {              
                that.directions.push(results[i]);
                if (results[i].address_components[j].types[0] == "locality") {
                  that.ciudades.push({name: results[i].address_components[j].long_name});
                }      
              }
            }
            that.registerUserForm.patchValue({city: that.ciudades[0].name});
            this.changeCity(); 
          }
        }
    });
  }

  changeCity(){
    for (var i = 0; i < this.directions.length; ++i) {
      for (var j = 0; j < this.directions[i].address_components.length; ++j) {
        if (this.registerUserForm.value.city == this.directions[i].address_components[j].long_name) {

          for (var m = 0; m < this.directions[i].address_components.length; ++m) {
            if (this.directions[i].address_components[m].types[0] == "administrative_area_level_1") {
              this.registerUserForm.patchValue({state: this.directions[i].address_components[m].long_name}); 
            }

            if (this.directions[i].address_components[m].types[0] == "country") {
              this.registerUserForm.patchValue({land: this.directions[i].address_components[m].long_name});
            }
          }

          this.registerUserForm.patchValue({latitude: this.directions[i].geometry.location.lat()}); 
          this.registerUserForm.patchValue({longitude: this.directions[i].geometry.location.lng()}); 
        }
      }
    }
  }

  async takePicture(event: any){
    const input = <File>event.target.files[0];
    var reader = new FileReader();

    reader.onload = (event: any) => {
      this.imageProfile = event.target.result;
      this.sendPhotos(input);
    }
    
    reader.readAsDataURL(event.target.files[0]); 
  }

  sendPhotos(file){
    this.imageService.generateUrl(file).subscribe(x => {
      let image = new Image();
      image.urlImage = x.value.urlImage;

      this.imageService.create(image.urlImage).subscribe(i => {
        let idImage = i.value;
        console.log(idImage);
        this.registerUserForm.patchValue({imageId: idImage});
      }, error => {
        this.util.presentToast(error.error.value);
      }); 
    }, error => {
      this.util.presentToast(error.error.value);
    }); 
  }

  dismiss() {
    this.modalController.dismiss(
      true
    );
  }

  dismissyactualiza() {
    this.modalController.dismiss(
      'reconsultarperfil'
    );
  }

  crearperfil(){

    if (this.registerUserForm.valid) {  

      if (this.registerUserForm.value.check) {

        this.registerUserForm.patchValue({ name: this.capitalize(this.registerUserForm.value.name) });
        this.registerUserForm.patchValue({ lastName: this.capitalize(this.registerUserForm.value.lastName) });
        this.registerUserForm.patchValue({ latitude: this.registerUserForm.value.latitude.toString() });
        this.registerUserForm.patchValue({ longitude: this.registerUserForm.value.longitude.toString() });

        if(this.logincon != 'phone'){
          this.registerUserForm.patchValue({ phone: this.registerUserForm.value.code_dial + this.registerUserForm.value.phone });
        }
        //alert(JSON.stringify(this.registerUserForm.value));

        if (this.registerUserForm.value.imageId != '') { 

            	this.util.loading18segundos('Creando perfil...');
              this.api.createprofile(this.registerUserForm.value).subscribe((res: any ) =>{
                console.log('res guardar perfil',res);
                localStorage.removeItem('loginuserInfo');
                this.util.quitarloading();
                this.dismissyactualiza();
              }, error => {
                this.util.quitarloading();
                //alert(JSON.stringify(error));
                this.util.presentToast(error.error.error)
                //this.dismiss();
              });
          
        } else {

            var data = {
              urlImage: 'assets/avatarassetsimage.png'
            }
            this.util.loading18segundos('Creando perfil...');
            this.api.createimage(data).subscribe((res: any ) =>{
              this.registerUserForm.patchValue({imageId: res.value});
              this.api.createprofile(this.registerUserForm.value).subscribe((res: any ) =>{
                localStorage.removeItem('loginuserInfo');
                this.util.quitarloading();
                this.dismissyactualiza();
              }, error => {
                //alert(JSON.stringify(error));
                console.log('el error:',error.error.error);
                this.util.quitarloading();
                this.util.presentToast(error.error.error)
                //this.dismiss();
              }); 
            });
          
        }

      } else {
        this.util.presentToast('Debe aceptar los términos y condiciones');
      }

    } else {
      this.util.presentToast('Complete los campos del formulario');
      this.validateAllFormFields(this.registerUserForm);
    } 
  }

  capitalize(text) {
    return text.replace(/\b\w/g , function(m){ return m.toUpperCase(); } );
  }

  onValueChanged(data?: any) {
    if (!this.registerUserForm) { return; }
    const form = this.registerUserForm;

    for (const field in this.formErrors) { 
      const control = form.get(field);
      this.formErrors[field] = '';
      if (control && control.dirty && !control.valid) {
        for (const key in control.errors) {
          this.formErrors[field] += true;
          console.log(key);
        }
      } 
    }
  }

  validateAllFormFields(formGroup: FormGroup) {
    Object.keys(formGroup.controls).forEach(field => {
      const control = formGroup.get(field);
      if (control instanceof FormControl) {
        control.markAsDirty({ onlySelf:true });
        this.onValueChanged();
      } else if (control instanceof FormGroup) {
        this.validateAllFormFields(control);
      }
    });
  }

}
