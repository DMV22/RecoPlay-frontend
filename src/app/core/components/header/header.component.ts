import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnInit,
  OnDestroy
} from '@angular/core';
import { LoaderService } from '../../services/loader.service';
import { AuthService } from '../../services/auth.service';
import { UserService } from '../../services/user.service';
import { ThemeService, Theme } from '../../services/theme.service';
import { Router } from '@angular/router';
import { map, takeUntil} from 'rxjs/operators';
import { Observable, Subject } from 'rxjs';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent implements OnInit, OnDestroy {

  @Input() isDisplayed = false;

  currentUserInfo$!: Observable<CurrentUser>;
  currentTheme: Theme = 'light';

  private destroy$ = new Subject<void>();

  constructor(
    public loaderService: LoaderService,
    private authService: AuthService,
    private userService: UserService,
    private themeService: ThemeService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.currentUserInfo$ = this.userService.getCurrentUserInfo$();

    this.themeService
      .getTheme$()
      .pipe(takeUntil(this.destroy$))
      .subscribe(theme => {
        this.currentTheme = theme;
      });
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }

  get isUserLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  get requestsAmount$(): Observable<number> {
    return this.currentUserInfo$.pipe(
      map(user =>
        user.friendRequests.filter(
          ({ to }) => to._id === user._id
        ).length
      )
    );
  }

  get userName$(): Observable<string> {
    return this.currentUserInfo$.pipe(
      map(user => user.userName)
    );
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}