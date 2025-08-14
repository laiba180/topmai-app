import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { UtilService } from '../services/util.service';
import { WalletService } from '../services/wallet.service';
import { ApiService } from 'src/app/services/api.service';

@Component({
  selector: 'app-my-cards',
  templateUrl: './my-cards.page.html',
  styleUrls: ['./my-cards.page.scss'],
})
export class MyCardsPage implements OnInit {
  cards: any = [];

  constructor(
    private location: Location,
    private router: Router,
    private wallet: WalletService,
    private api: ApiService,
    private util: UtilService
  ) {}

  ngOnInit() {
    this.getCards();
  }

  ionViewWillEnter() {
    this.getCards();
  }

  getCards() {
    const data = { id: localStorage.getItem('perfilid') };
    this.wallet.getCard(data).subscribe((res: any) => {
      this.cards = res;
      for (const element of this.cards) {
        element.last4 = element.number.toString().substr(0, 4);
      }
    });
  }

  goBack() {
    this.location.back();
  }

  goToPage(url) {
    const data = { id: localStorage.getItem('perfilid') };
    const profile = JSON.parse(localStorage.getItem('userTP'));

    if (profile != null && profile !== 'undefined') {
      if (profile.identityValidated === true) {
        void this.router.navigate([url]);
      } else {
        this.api.hasPendingIdentityValidation(data).subscribe((res: any) => {
          if (res === true) {
            this.util.presentToast(
              'Ya tienes una solicitud de validación de identidad pendiente'
            );
          } else {
            this.router.navigate(['identity-validation']);
          }
        });
      }
    }
  }
}
