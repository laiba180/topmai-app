import { Component, OnInit } from '@angular/core';
import { ApiService } from "../../services/api.service"
import { UtilService } from '../../services/util.service';
import { Location } from '@angular/common';

@Component({
  selector: 'app-qr-generate',
  templateUrl: './qr-generate.page.html',
  styleUrls: ['./qr-generate.page.scss'],
})
export class QrGeneratePage implements OnInit {

	codeGenerate = '';
  infoperfiltoview: any;
  imageProfile:any = '';
  uid: any;
  margin: number = 2;

  constructor(
    private util: UtilService,
    public api: ApiService,
    private location: Location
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
    console.log(profile);
    if(profile!=null&&profile!='undefined')
    {
      this.infoperfiltoview = profile;
      this.imageProfile = profile.UrlImage;
      this.infoperfiltoview.Country = profile.Land;
      this.infoperfiltoview.GenderId = profile.GenderId;
    }
  }

  dismiss(){
    this.location.back();
  }
  getAvatarUrl(profile: any): string {
    const urlImage = profile?.UrlImage?.trim() || '';
  
    // Verifica si la URL no está vacía y no es la imagen por defecto
    const isCustomImage = urlImage !== '' && urlImage !== 'assets/avatarassetsimage.png';
    if (isCustomImage) {
      return urlImage;
    }
  
    const fullName: string = profile?.FullName || '';
    const firstLetter = fullName.charAt(0).toLowerCase();
  
    const charCode = firstLetter.charCodeAt(0);
    const aCode = 'a'.charCodeAt(0);
  
    if (charCode >= aCode && charCode <= aCode + 25) {
      const imageNumber = charCode - aCode + 1; // a=1, b=2, ..., z=26
      return `assets/fotos/${imageNumber}.png`;
    }
  
    // Si no es una letra válida, usa imagen por defecto
    return 'assets/avatarassetsimage.png';
  }

}
