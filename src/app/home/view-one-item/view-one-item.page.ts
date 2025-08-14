import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { OneItemBuyModelPage } from './one-item-buy-model/one-item-buy-model.page';
import { ModalController } from '@ionic/angular';
import { ApiService } from '../../services/api.service';
import { UtilService } from '../../services/util.service';
import { AuthenticationService } from 'src/app/services/authentication.service';

@Component({
  selector: 'app-view-one-item',
  templateUrl: './view-one-item.page.html',
  styleUrls: ['./view-one-item.page.scss'],
})
export class ViewOneItemPage implements OnInit {
  id; imageSet;
  innerWidth;
  selectedImagesSet;
  subSliderImages;
  ImageArray: any = [];
  temporal: any = [];
  publication_details: any;
  price: any;
  priceNote: any;
  description: any;
  name: any;
  rating = 0;
  comment = '';
  reviewType: any;
  commentShow: any = [];
  commentArray: any = [];
  bandComment = true;

  constructor(
    private api: ApiService,
    private util: UtilService,
    private location: Location,
    private route: ActivatedRoute,
    public modalController: ModalController,
    private readonly authenticationService: AuthenticationService
  ) { //doom principal
    this.imagearray();  //array de imagenes

    this.getpublicationdetails();  //detalles de publicacion

    this.getCommentsPublication(); // comentarios de publicacion
  }

  imagearray() {
    // this.id = this.route.snapshot.paramMap.get('id');
    // this.subSliderImages=[
    //   'assets/homePage/single-items/1/sub-slider1.png',
    //   'assets/homePage/single-items/1/sub-slider1.png',
    //   'assets/homePage/single-items/1/sub-slider1.png',
    // ];
    // this.imageSet= [
    //   [{path:'assets/homePage/single-items/1/slider1.jpg'},
    //     {path:'assets/homePage/single-items/1/slider1.jpg'},
    //     {path:'assets/homePage/single-items/1/slider1.jpg'},],
    //   [{path:'assets/homePage/single-items/1/slider2.jpg'},
    //     {path:'assets/homePage/single-items/1/slider2.jpg'},
    //     {path:'assets/homePage/single-items/1/slider2.jpg'},],
    //   [{path:'assets/homePage/single-items/1/slider3.jpg'},
    //     {path:'assets/homePage/single-items/1/slider3.jpg'},
    //     {path:'assets/homePage/single-items/1/slider3.jpg'},]
    // ];
    // this.selectedImagesSet=this.imageSet[0];

    // this.ImageArray=[
    // {'image':'assets/homePage/single-items/1/slider3.jpg'},
    // {'image':'assets/homePage/single-items/1/slider2.jpg'},
    // {'image':'assets/homePage/single-items/1/slider1.jpg'}]
  }

  getpublicationdetails() {
    this.id = this.route.snapshot.paramMap.get('id');
    console.log('id publicacion obtenido por los parametros de Navegacion del usuario: this.id=', this.id);
    const data = {
      id: this.id
    };
    this.util.loading18segundos('Cargando detalles de publicación...');
    this.api.getPublicationdetailsbyID(data).subscribe((res: any) => {
      this.util.closeLoading();
      console.log('res Of, getPublicationdetailsbyID', res);
      this.name = res.name;
      this.price = res.price;
      this.priceNote = res.priceNote;
      this.publication_details = res;
      this.description = res.description;
      for (let i = 0; i < res.publicationImages.length; i++) {
        this.temporal = [
          { image: this.publication_details.publicationImages[i].urlImage }];
        console.log('ImageArray', this.ImageArray);
        this.ImageArray.push(this.temporal);
      }
    });
    console.log('ImageArray', this.ImageArray);
  }

  getCommentsPublication() {
    this.id = this.route.snapshot.paramMap.get('id');
    const data = {
      id: this.id
    };

    //tipo de revision
    this.api.getReviewTypeAll(data).subscribe((res: any) => {
      if (res.length > 0) {
        this.reviewType = res[0].id;
      }
    }, error => {
    });

    //get comentarios
    this.commentShow = [];
    this.api.getPublicationComment(data).subscribe((res: any) => {
      console.log(res);
      this.commentArray = res;
      for (let i = 0; i < this.commentArray.length; ++i) {
        if (i < 3) {
          this.commentShow.push(this.commentArray[i]);
        }
      }
    }, error => {
    });
  }

  ngOnInit() {
    this.innerWidth = window.innerWidth;
  }

  goBack() {
    this.location.back();
  }

  selectSubSlider(index) {
    console.log(index);
    this.selectedImagesSet = this.imageSet[index];
    console.log(this.selectedImagesSet);
  }

  onRatingChange(rating) {
    console.log(rating);
    this.rating = rating;
  }

  sendComment() {
    if (this.rating > 0 && this.comment !== '') {
      const data = {
        fromId: this.authenticationService.userId,
        publicationId: this.id,
        toId: this.publication_details.publisherId,
        content: this.comment,
        valoration: this.rating,
        reviewTypeId: this.reviewType
      };
      this.util.loading18segundos('Enviando comentario...');
      this.api.createProfileReview(data).subscribe((res: any) => {
        console.log(res);
        this.sendRating();
      }, error => {
        this.util.closeLoading();
        this.comment = '';
        this.rating = 0;
        if (error?.error?.error) {
          this.util.closeLoading();
          this.util.presentToast(error?.error?.error);
        }
      });
    } else {
      this.util.presentToast('Debe agregar una calificación y un comentario.');
    }
  }

  sendRating() {
    const data = {
      fromId: this.authenticationService.userId,
      publicationId: this.id,
      comment: this.comment
    };
    this.api.createPublicationComment(data).subscribe((res: any) => {
      console.log(res);
      this.util.closeLoading();
      this.util.presentToast('Comentario enviado con éxito...');
      this.comment = '';
      this.rating = 0;
      this.getCommentsPublication();
    }, error => {
      if (error?.error?.error) {
        this.util.closeLoading();
        this.util.presentToast(error?.error?.error);
      }
    });
  }

  async presentModal() {
    const modal = await this.modalController.create({
      component: OneItemBuyModelPage,
    });
    return await modal.present();
  }

}
