
import { Injectable } from '@angular/core';
import { CanLoad, Router } from '@angular/router';

 
export const INTRO_KEY = 'intro-seen';
 
@Injectable({
  providedIn: 'root'
})
export class SessionGuard implements CanLoad {
 
  constructor(private router: Router) { }
  
  async canLoad(): Promise<boolean> {
      const uid = localStorage.getItem('uid');      
      if (uid==null||uid==undefined||uid=='false') {
        console.log('entro guard')
        this.router.navigateByUrl('/presentation', { replaceUrl:true });
        return true;
      } else {
        return false;
      }
  }
}
