import { Component, ElementRef, OnInit, ViewChild, ViewContainerRef } from '@angular/core';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { IonContent, Platform, PopoverController } from '@ionic/angular';
import * as _ from 'lodash';
import { CSSEscape } from './util';
import Hammer from 'hammerjs';
import { Contacts } from '@capacitor-community/contacts';
import { ContactsService } from '../../services/contacts.service';
import { UtilService } from '../../services/util.service';
import { OptionsContactPage } from './options-contact/options-contact.page';
import { GlobalEventService } from '../../services/global-event.service';

import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-contact-list',
  templateUrl: './contact-list.page.html',
  styleUrls: ['./contact-list.page.scss']
})

export class ContactListPage implements OnInit {

  searchPlaceholder: string = '';

  @ViewChild(IonContent, { static: true }) private content: IonContent;
  contacts: any = [];
  sortedItems: any = {};
  alphabet: any = [];
  highlight = true;
  arrayContact: any = [];
  contactServ: any = [];
  showEmpty = false;
  items: Array<any> = [];
  myInput: any = '';
  showMenu = true;

  constructor(
    private location: Location,
    private router: Router,
    private _elementRef: ElementRef,
    private vcRef: ViewContainerRef,
    public platform: Platform,
    private api: ContactsService,
    private util: UtilService,
    private popoverController: PopoverController,
    public event: GlobalEventService,
    private translate: TranslateService
  ) {

    this.translate.get('BUSCAR-CONTACTO').subscribe((translatedText: string) => {
      this.searchPlaceholder = translatedText;
    });

    // Escuchar cambios de idioma
    this.translate.onLangChange.subscribe(() => {
      this.translate.get('BUSCAR-CONTACTO').subscribe((translatedText: string) => {
        this.searchPlaceholder = translatedText;
      });
    });
  }

  ngOnInit() {
    this.setupHammerHandlers();
    this.setupScrollHandlers();
    this.alphaScrollGoToList();

    this.event.getObservable().subscribe((data) => {
      this.getContacts();
    });

    const uid = localStorage.getItem('uid');
    if (uid != null && uid != 'undefined' && uid != 'false') {
      this.showMenu = false;
    }
  }

  ionViewWillEnter() {
    const uid = localStorage.getItem('uid');
    
    if (uid != null && uid != 'undefined' && uid != 'false') {
      this.showMenu = false;
    }
    this.getContacts();
  }

  async getContacts() {
    const data = {
      id: localStorage.getItem('uid')
    };
    
    await this.api.getContacts(data).subscribe(
      (res: any) => {
        

        
        

        if (res.isSuccess) {
          this.showEmpty = false;
          const contacts = res.result;
          const tmp: any = {};
          for (let i = 0; i < contacts.length; i++) {
            if (contacts[i].ContactProfileId) {
              const listValue: any = _.get(contacts[i], 'Name');
              const letter = listValue.toUpperCase().charAt(0);
              if (typeof tmp[letter] === 'undefined') {
                tmp[letter] = [];
              }
              tmp[letter].push({ $implicit: contacts[i] });
            }
          }

          this.alphabet = this.iterateAlphabet(tmp);
          this.sortedItems = tmp;
          this.items = tmp;
        } else {
          this.sortedItems = [];
          this.showEmpty = true;
          this.alphabet = this.iterateAlphabet({});
        }

      }, (err: any) => {
        
        this.sortedItems = [];
        this.showEmpty = true;
        this.alphabet = this.iterateAlphabet({});
      });
  }

  onInput(ev: any) {
    this.myInput = ev.target.value || '';
  }
  

  goBack() {
    this.router.navigate([`chat/chat-list`]);
  }

  keys() {
    return Object.keys(this.contacts);
  }

  gotoProfile1() {
    this.router.navigate([`profile1`]);
  }

  gotoNewContact() {
    this.router.navigate([`register`]);
  }

  alphaScrollGoToList(letter: string = null) {
    if (!letter) {
      const selector = '.ion-alpha-scroll ion-item-divider';
      const letterDivider: any = this._elementRef.nativeElement.querySelector(selector);

      if (letterDivider) {
        const letterDividerId: string = letterDivider.id;
        letter = letterDividerId.replace('scroll-letter-', '');
      }
    }

    if (letter) {
      const selector: string = '#scroll-letter-' + CSSEscape.escape(letter);
      const letterDivider: any = this._elementRef.nativeElement.querySelector(selector);

      if (letterDivider) {
        const offsetY = letterDivider.offsetTop;
        const offsetX = letterDivider.offsetLeft;

        this.content.scrollToPoint(offsetX, offsetY, 1500);
        this.highlightLetter(letter);
      }
    }
  }

  iterateAlphabet(alphabet: any) {
    let str = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numbers: Array<any> = [];

    if (Object.keys(alphabet).length > 0) {
      str = '';
      for (let i = 0; i < Object.keys(alphabet).length; i++) {
        str += Object.keys(alphabet)[i];
      }
    }

    for (let i = 0; i < str.length; i++) {
      const nextChar = str.charAt(i);
      numbers.push(nextChar);
    }

    numbers.sort(function (a, b) {
      return a < b ? -1 : 1;
    });

    return numbers;
  }

  setupHammerHandlers() {
    const sidebarEle: HTMLElement = this._elementRef.nativeElement.querySelector('.ion-alpha-sidebar');

    if (!sidebarEle) { return; }

    const mcHammer = new Hammer(sidebarEle, {
      recognizers: [
        [Hammer.Pan, { direction: Hammer.DIRECTION_VERTICAL }],
      ]
    });

    mcHammer.on('panup pandown', _.throttle((e: any) => {
      const closestEle: any = document.elementFromPoint(e.center.x, e.center.y);
      if (closestEle && ['LI', 'A'].indexOf(closestEle.tagName) > -1) {
        const letter = closestEle.innerText;
        if (letter) {
          this.alphaScrollGoToList(letter);
        }
      }
    }, 50));
  }

  setupScrollHandlers() {
    const offsetY = document.documentElement.scrollTop;
    const selector = '.ion-alpha-scroll ion-item-divider';
    const letterDividers: any = this._elementRef.nativeElement.querySelectorAll(selector);

    for (let i = 0; i < letterDividers.length; i++) {
      if (letterDividers[i].offsetTop <= offsetY) {
        const letterDivider = letterDividers[i];
        if (letterDivider) {
          const letterDividerId: string = letterDivider.id;
          const letter = letterDividerId.replace('scroll-letter-', '');
          this.highlightLetter(letter);
        }
      }
    }
  }

  highlightLetter(letter: string) {
    if (!this.highlight) { return; }

    const sidebarLetterElements: any = this._elementRef.nativeElement.querySelectorAll('.ion-alpha-sidebar li a');
    for (let i = 0; i < sidebarLetterElements.length; i++) {
      sidebarLetterElements[i].classList.remove('selected');
    }

    const letterEl: any = this._elementRef.nativeElement.querySelector('#sidebar-letter-' + letter);
    letterEl.classList.add('selected');
  }

  trackBySortedItems(index: number, item: any): number {
    return index;
  }

  viewContact(item) {
    console.log(item)
    this.router.navigate(['chat/profile', { data: JSON.stringify(item) }]);
  }

  async presentPopover(ev: any) {
    const popover = await this.popoverController.create({
      component: OptionsContactPage,
      cssClass: 'my-custom-class-popoverContact',
      event: ev,
      mode: 'ios',
      translucent: true
    });
    await popover.present();

    const { role } = await popover.onDidDismiss();
  }

  goQR() {
    this.router.navigate(['qr-scanner']);
  }

getAvatarUrl(profile: any): string {
  console.log(profile);
  const urlImage = profile?.UrlImage?.trim() || '';

  // Verifica si la URL no está vacía y no es la imagen por defecto
  const isCustomImage = urlImage !== '' && urlImage !== 'assets/avatarassetsimage.png';
  if (isCustomImage) {
    return urlImage;
  }

  const fullName: string = profile?.Name || '';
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
