
import { Component, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ApiService } from './services/api';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {

  backendMessage = signal('Loading backend message...');

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.apiService.getInfo().subscribe({
      next: (response: any) => {
        console.log('API Response:', response);

        this.backendMessage.set(response.message);
      },
      error: (error) => {
        console.error('API Error:', error);
        this.backendMessage.set('Unable to connect to backend');
      }
    });
  }
}
