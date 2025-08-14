import { Component, OnInit } from '@angular/core';
import { ApiService } from '../services/api.service';
import { UtilService } from '../services/util.service';
import { ModalController, NavController, NavParams } from '@ionic/angular';

@Component({
  selector: 'app-popover-calification',
  templateUrl: './popover-calification.page.html',
  styleUrls: ['./popover-calification.page.scss'],
})
export class PopoverCalificationPage implements OnInit {

  rating: any = [];
  name = '';
  id: any;
  sellId: any;

  constructor(
    public modalController: ModalController,
    private api: ApiService,
    private util: UtilService,
    private nav: NavParams
  ) {
    this.name = nav.get('data');
    this.id = nav.get('id');
    this.sellId = nav.get('sell');
  }

  ngOnInit() {

    // obtener todas los tipos de calificaciones para enviar el valor
    this.api.getReviewTypeAll(null).subscribe((res: any) => {
      for (let i = 0; i < res.length; i++) {
        console.log('mis ratings');


        const rating = { type: res[i], value: 0 };
        this.rating.push(rating);


        console.log(this.rating);
      }
    });

  }

  dismiss() {
    this.modalController.dismiss({
      dismissed: false
    });
  }

  onRatingChange(event, rating) {
    this.rating.find(x => x.type == rating.type).value = event;
    console.log(this.rating);
  }


  sendValoration() {
    this.util.loading2segundos('Enviando calificación...');
    for (let i = 0; i < this.rating.length; i++) {
      const data = {
        fromId: localStorage.getItem('uid'),
        toId: this.id,
        valoration: this.rating[i].value,
        reviewTypeId: this.rating[i].type.Id,
        sellId: this.sellId
      };
      this.api.createProfileReview(data).subscribe((res: any) => {
        this.util.closeLoading();
        this.util.presentToast('Calificación envidada con éxito');
        this.modalController.dismiss({
          dismissed: true
        });
      }, error => {
        this.util.closeLoading();
        if (error?.error?.error) {
          this.util.closeLoading();
          this.util.presentToast(error?.error?.error);
        }
      });

    }

  }

}
