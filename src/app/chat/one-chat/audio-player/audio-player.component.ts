import { Component, ElementRef, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { IonButton, IonIcon } from "@ionic/angular/standalone";

@Component({
  selector: 'app-audio-player',
  standalone: true,
  templateUrl: './audio-player.component.html',
  styleUrls: ['./audio-player.component.scss'],
  imports: [
    IonButton,
    IonIcon
  ]
})
export class AudioPlayerComponent implements OnInit, OnDestroy {
  @Input() audioUrl!: string;
  @ViewChild('audioElement') audioElementRef!: ElementRef<HTMLAudioElement>;
  @Output() playStart = new EventEmitter<void>(); 
  @Output() playEnd = new EventEmitter<void>(); 

  isPlaying: boolean = false;
  audioDuration: number = 0;
  audioCurrentTime: number = 0;
  audioDurationDisplay: string = '00:00';
  audioCurrentTimeDisplay: string = '00:00';

  constructor() { }

  ngOnInit() {
  }

  ngAfterViewInit() {
    if (this.audioElementRef && this.audioElementRef.nativeElement) {
      const audio = this.audioElementRef.nativeElement;

      audio.addEventListener('loadedmetadata', () => {
        console.log(audio)
        this.audioDuration = audio.duration;
        this.audioDurationDisplay = this.formatTime(audio.duration);
      });

      audio.addEventListener('timeupdate', () => {
        this.audioCurrentTime = audio.currentTime;
        this.audioCurrentTimeDisplay = this.formatTime(audio.currentTime);
      });

      audio.addEventListener('play', () => {
        this.isPlaying = true;
        this.playStart.emit(); 
      });

      audio.addEventListener('pause', () => {
        this.isPlaying = false;
      });

      audio.addEventListener('ended', () => {
        this.isPlaying = false;
        this.audioCurrentTime = 0;
        this.audioCurrentTimeDisplay = '00:00';
        this.playEnd.emit(); 
      });
    }
  }

  ngOnDestroy() {
    if (this.audioElementRef && this.audioElementRef.nativeElement) {
      this.audioElementRef.nativeElement.pause();
      this.audioElementRef.nativeElement.src = '';
    }
  }

  stopPropagationForSlider(event: Event) {
    event.stopPropagation();
  }

  togglePlayPause(event: Event) {
    event.stopPropagation();
    if (this.audioElementRef && this.audioElementRef.nativeElement) {
      const audio = this.audioElementRef.nativeElement;
      if (this.isPlaying) {
        audio.pause();
      } else {
        audio.play().catch(error => {
          console.error( error);
        });
              }
    }
  }

  pause() { 
    if (this.audioElementRef && this.audioElementRef.nativeElement) {
      this.audioElementRef.nativeElement.pause();
    }
  }

  seekAudio(event: any) {
    if (this.audioElementRef && this.audioElementRef.nativeElement) {
      const audio = this.audioElementRef.nativeElement;
      audio.currentTime = event.target.value;
    }
  }

  formatTime(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    const formattedMinutes = minutes < 10 ? '0' + minutes : minutes.toString();
    const formattedSeconds = remainingSeconds < 10 ? '0' + remainingSeconds : remainingSeconds.toString();
    return `${formattedMinutes}:${formattedSeconds}`;
  }
}