import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth-service';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  private _authService = inject(AuthService);
  private _router = inject(Router);

  logout(): void {
    this._authService.logout();
    this._router.navigate(['/admin/login'], { replaceUrl: true });
  }
}
