import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { UtilService } from '../../services/util.service';

@Component({
  selector: 'app-modalpageneedloggin',
  templateUrl: './modalpageneedloggin.page.html',
  styleUrls: ['./modalpageneedloggin.page.scss'],
})
export class ModalpageneedlogginPage implements OnInit {

  constructor(
    private api: ApiService,
    private util: UtilService,

  ) {
  }

  ngOnInit() {
    this.util.closeLoading();
  }

}
