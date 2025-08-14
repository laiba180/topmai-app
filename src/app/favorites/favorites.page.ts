import { Component, OnInit } from '@angular/core';
import {Router} from '@angular/router';
import { PublicationService } from '../services/publication.service';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-favorites',
  templateUrl: './favorites.page.html',
  styleUrls: ['./favorites.page.scss'],
})
export class FavoritesPage implements OnInit {

	selectedCategory: string = 'publication';
	favArray: any;
	favArray1: any;
	itemsVirticale: any = [];
	band: number = 0;
	showEmpty1: boolean = false;
	showEmpty2: boolean = false;

  constructor(
  	private router: Router,
  	private publicationService: PublicationService,
  	private api: ApiService,
  	) { }

  ngOnInit() {
  	this.getFavorite();
  	this.getFavoriteSeller();
    console.log(this.favArray1);
  }

  goBack(){
    this.router.navigate([`tabs/about-me`]);
  }

  segmentChanged(){

  }

  async getFavorite() {
    let uid = localStorage.getItem('uid');
    let data = {
      id: uid
    }
    this.itemsVirticale = [];
    await this.publicationService.favGet(data).subscribe((res: any) => {
      console.log(res);
      if (res.length > 0) {
        this.favArray = res;
        this.showEmpty1 = false;
        for (var j = 0; j < this.favArray.length; ++j) {
	        if (this.favArray[j].publication.Publisher) {
	          if (this.favArray[j].publication.Publisher.image.UrlImage) {
	            this.favArray[j].publication.imageP = this.favArray[j].publication.Publisher.image.UrlImage;
	          }
	        } else {
	          this.favArray[j].publication.imageP = '';
	        }
          this.itemsVirticale.push(this.favArray[j].publication);
	      }
        console.log(this.itemsVirticale);

      } else {
      	this.showEmpty1 = true;
      }
    }, error => {
      this.showEmpty1 = true;
    });
  }

  getClass(i){
    if (i===0){
      {return 'left-col first-row';}
    }
    else if (i===1){
      {return 'right-col first-row';}
    }
    else if (i%2 === 0)
      {return 'left-col';}
    else
      {return 'right-col';}
  }

  async getFavoriteSeller() {
    let uid = localStorage.getItem('uid');
    let data = {
      id: uid
    }
    await this.api.getFavoriteSeller(data).subscribe((res: any) => {
      console.log(res);
      if (res.length > 0) {
        this.favArray1 = res;
        this.showEmpty2 = false;
      } else {
      	this.showEmpty2 = true;
      }
    }, error => {
    	this.showEmpty2 = true;
      console.log(error)
    });
  }

  async openSellerProfileModel(id) {
    this.router.navigate([`/publication-detail/${id}`])
  }

  setProfile(id){
    this.router.navigate([`/home/seller-profile-model/${id}`]);
  }

}
