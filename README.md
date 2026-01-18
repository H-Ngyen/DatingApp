# DATING APP - TÀI LIỆU KỸ THUẬT CHI TIẾT

## 📋 TỔNG QUAN DỰ ÁN

Dating App là một ứng dụng web full-stack được xây dựng với kiến trúc client-server, sử dụng ASP.NET Core Web API cho backend và Angular cho frontend. Ứng dụng cung cấp các tính năng xác thực người dùng, quản lý tài khoản và hiển thị danh sách người dùng.

### Công nghệ sử dụng

**Backend:**
- .NET 10.0
- ASP.NET Core Web API
- Entity Framework Core 10.0.1
- SQL Server
- JWT Authentication
- HTTPS/SSL

**Frontend:**
- Angular 21.0.0
- TypeScript 5.9.2
- Bootstrap 5.3.8
- NgBootstrap 20.0.0
- RxJS 7.8.0
- Font Awesome 4.7.0

---

## 🏗️ KIẾN TRÚC HỆ THỐNG

### Cấu trúc thư mục tổng quan

```
DatingApp/
├── API/                          # Backend ASP.NET Core
│   ├── Controllers/              # API Controllers
│   ├── Data/                     # Database Context & Migrations
│   ├── DTOs/                     # Data Transfer Objects
│   ├── Entities/                 # Database Models
│   ├── Extensions/               # Service Extensions
│   ├── Interfaces/               # Service Interfaces
│   ├── Services/                 # Business Logic Services
│   ├── Certs/                    # SSL Certificates
│   └── Program.cs                # Application Entry Point
│
├── client/                       # Frontend Angular
│   ├── src/
│   │   ├── app/                  # Main Application
│   │   ├── core/                 # Core Services
│   │   ├── features/             # Feature Modules
│   │   ├── layouts/              # Layout Components
│   │   ├── types/                # TypeScript Interfaces
│   │   └── environments/         # Environment Configs
│   └── ssl/                      # SSL Certificates
│
└── DatingApp.sln                 # Solution File
```

---

## 🔧 BACKEND - ASP.NET CORE API

### 1. Program.cs - Cấu hình ứng dụng

**Chức năng chính:**
- Cấu hình Dependency Injection
- Thiết lập HTTPS với SSL certificate
- Cấu hình CORS cho phép Angular client kết nối
- Thiết lập Authentication & Authorization middleware

**Chi tiết cấu hình:**

```csharp
// Kestrel Server Configuration
- Port: 5001 (HTTPS)
- SSL Certificate: Certs/localhost.pfx
- Password: 123123

// CORS Policy
- Allowed Origins: http://localhost:4200, https://localhost:4200
- Allowed Methods: All
- Allowed Headers: All

// Middleware Pipeline
1. CORS
2. HTTPS Redirection
3. Authentication
4. Authorization
5. Controllers Mapping
```

### 2. Data Layer

#### DataContext.cs
- Kế thừa từ `DbContext`
- Quản lý kết nối database SQL Server
- DbSet: `Users` (AppUser entity)

#### Entity: AppUser
```csharp
Properties:
- Id: int (Primary Key, Auto-increment)
- UserName: string (Required)
- PasswordHash: byte[] (Required)
- PasswordSalt: byte[] (Required)
```

#### Database Migration
- Migration Name: `InitalCreate`
- Tạo bảng Users với các cột: Id, UserName, PasswordHash, PasswordSalt
- Connection String: `Server=localhost;Database=DatingApp;User Id=sa;Password=123456;TrustServerCertificate=True;`

### 3. Controllers

#### BaseApiController
- Base class cho tất cả controllers
- Route pattern: `api/[controller]`
- Attributes: `[ApiController]`

#### AccountController
**Endpoints:**

1. **POST /api/account/register**
   - Input: `RegisterDto` (Username, Password)
   - Process:
     - Kiểm tra username đã tồn tại
     - Hash password với HMACSHA512
     - Lưu user vào database
     - Tạo JWT token
   - Output: `UserDto` (Username, Token)

2. **POST /api/account/login**
   - Input: `LoginDto` (Username, Password)
   - Process:
     - Tìm user theo username
     - Verify password hash
     - Tạo JWT token
   - Output: `UserDto` (Username, Token)

**Security Implementation:**
- Password hashing: HMACSHA512
- Salt: Random key cho mỗi user
- Token: JWT với expiry 7 ngày

#### UsersController
**Endpoints:**

1. **GET /api/users**
   - Authorization: AllowAnonymous
   - Output: Danh sách tất cả users

2. **GET /api/users/{id}**
   - Authorization: Required (JWT)
   - Output: User theo ID

### 4. DTOs (Data Transfer Objects)

#### RegisterDto
- Username: string (Required)
- Password: string (Required)

#### LoginDto
- Username: string (Required)
- Password: string (Required)

#### UserDto
- Username: string (Required)
- Token: string (Required)

### 5. Services

#### TokenService (ITokenService)
**Chức năng:** Tạo JWT token cho authentication

**Implementation:**
- Algorithm: HmacSha512Signature
- Claims: NameIdentifier (Username)
- Expiry: 7 ngày
- Token Key: Lấy từ configuration (min 64 characters)

**Security:**
- Validate token key length
- Symmetric key encryption
- Claims-based authentication

### 6. Extensions

#### ApplicationServiceExtensions
**Đăng ký services:**
- Controllers
- DbContext với SQL Server
- CORS
- TokenService (Scoped)

#### IdentityServiceExtensions
**Cấu hình JWT Authentication:**
- Scheme: JwtBearer
- Validate Issuer Signing Key: true
- Validate Issuer: false
- Validate Audience: false
- Signing Key: Symmetric key từ configuration

### 7. Configuration Files

#### appsettings.Development.json
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=DatingApp;User Id=sa;Password=123456;TrustServerCertificate=True;"
  },
  "TokenKey": "super pro max plus strong key...",
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  }
}
```

---

## 🎨 FRONTEND - ANGULAR APPLICATION

### 1. Cấu trúc ứng dụng

#### Main Entry Point (main.ts)
- Bootstrap Angular application
- Import zone.js và localize
- Sử dụng standalone components

#### App Configuration (app.config.ts)
**Providers:**
- Zone Change Detection với event coalescing
- Browser Global Error Listeners
- Router
- HttpClient

### 2. Core Services

#### AccountService
**Chức năng:** Quản lý authentication và user state

**Properties:**
- baseUrl: API endpoint từ environment
- currentUser: Signal<User | null> - Reactive state management

**Methods:**

1. **login(model: any)**
   - POST request đến `/api/account/login`
   - Lưu user vào localStorage
   - Update currentUser signal
   - Return Observable

2. **setCurrentUser(user: User)**
   - Lưu user vào localStorage
   - Update currentUser signal

3. **logout()**
   - Xóa user khỏi localStorage
   - Reset currentUser signal

### 3. Components

#### AppComponent
**Chức năng:** Root component của ứng dụng

**Lifecycle:**
- ngOnInit:
  - Load users từ API
  - Restore user từ localStorage
  - Set current user

**Methods:**
- getUsers(): Fetch danh sách users từ API
- setCurrentUser(): Restore authentication state

#### Nav Component
**Chức năng:** Navigation bar với login/logout

**Features:**
- Login form với two-way binding
- Dropdown menu cho logged-in user
- Conditional rendering dựa trên auth state
- Bootstrap styling với NgBootstrap

**Template Features:**
- Responsive navbar
- Login form (username, password)
- User dropdown menu
- Conditional navigation links (Matches, Lists, Messages)

### 4. Types/Interfaces

#### User Interface
```typescript
{
  username: string,
  token: string
}
```

### 5. Environments

#### environment.development.ts
```typescript
{
  production: false,
  apiUrl: 'https://localhost:5001/api/',
  hubUrl: 'hub'
}
```

#### environment.ts (Production)
```typescript
{
  production: true,
  apiUrl: '/api/',
  hubUrl: 'hub'
}
```

### 6. Angular Configuration

#### angular.json
**Build Configuration:**
- Browser target: src/main.ts
- Styles: Bootstrap CSS + custom styles
- SSL enabled cho dev server
- SSL certificates: ./ssl/localhost-key.pem, ./ssl/localhost.pem
- File replacements cho environments

**Serve Configuration:**
- SSL: true
- Default port: 4200 (HTTPS)
- Development configuration mặc định

### 7. Package Dependencies

**Core Dependencies:**
- @angular/common, core, compiler: ^21.0.0
- @angular/forms: ^21.0.0
- @angular/router: ^21.0.0
- @ng-bootstrap/ng-bootstrap: ^20.0.0
- bootstrap: ^5.3.8
- rxjs: ~7.8.0

**Dev Dependencies:**
- @angular/cli: ^21.0.4
- TypeScript: ~5.9.2
- Vitest: ^4.0.8

---

## 🔐 BẢO MẬT & AUTHENTICATION

### Authentication Flow

1. **Registration:**
   ```
   Client → POST /api/account/register
   → Server validates username
   → Hash password với HMACSHA512
   → Save to database
   → Generate JWT token
   → Return UserDto với token
   ```

2. **Login:**
   ```
   Client → POST /api/account/login
   → Server validates credentials
   → Verify password hash
   → Generate JWT token
   → Return UserDto với token
   → Client lưu token vào localStorage
   ```

3. **Authenticated Requests:**
   ```
   Client → Add JWT token vào Authorization header
   → Server validates token
   → Extract claims
   → Allow/Deny access
   ```

### Security Features

1. **Password Security:**
   - HMACSHA512 hashing algorithm
   - Unique salt cho mỗi user
   - Salt và hash lưu riêng biệt

2. **Token Security:**
   - JWT với symmetric key encryption
   - Token expiry: 7 ngày
   - Claims-based authorization
   - Token key minimum 64 characters

3. **HTTPS/SSL:**
   - Backend: Port 5001 với SSL certificate
   - Frontend: HTTPS enabled với SSL certificates
   - Certificate files trong Certs/ và ssl/ folders

4. **CORS Policy:**
   - Chỉ cho phép specific origins
   - Configured headers và methods

---

## 🚀 DEPLOYMENT & CONFIGURATION

### Backend Setup

1. **Prerequisites:**
   - .NET 10.0 SDK
   - SQL Server
   - SSL Certificate (localhost.pfx)

2. **Database Setup:**
   ```bash
   dotnet ef database update
   ```

3. **Run Application:**
   ```bash
   cd API
   dotnet run
   ```
   - Application runs on: https://localhost:5001

### Frontend Setup

1. **Prerequisites:**
   - Node.js & npm 11.6.2
   - Angular CLI 21.0.4

2. **Install Dependencies:**
   ```bash
   cd client
   npm install
   ```

3. **Run Development Server:**
   ```bash
   npm start
   ```
   - Application runs on: https://localhost:4200

### Environment Variables

**Backend (appsettings.Development.json):**
- ConnectionStrings:DefaultConnection
- TokenKey (min 64 chars)

**Frontend (environment files):**
- apiUrl
- hubUrl
- production flag

---

## 📊 DATABASE SCHEMA

### Users Table
```sql
CREATE TABLE Users (
    Id INT PRIMARY KEY IDENTITY(1,1),
    UserName NVARCHAR(MAX) NOT NULL,
    PasswordHash VARBINARY(MAX) NOT NULL,
    PasswordSalt VARBINARY(MAX) NOT NULL
)
```

---

## 🔄 API ENDPOINTS SUMMARY

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/account/register | No | Đăng ký user mới |
| POST | /api/account/login | No | Đăng nhập |
| GET | /api/users | No | Lấy danh sách users |
| GET | /api/users/{id} | Yes | Lấy user theo ID |

---

## 🎯 FEATURES IMPLEMENTED

### ✅ Completed Features

1. **User Authentication:**
   - Registration với password hashing
   - Login với JWT token
   - Logout functionality
   - Persistent login (localStorage)

2. **User Management:**
   - List all users
   - Get user by ID
   - Protected routes với JWT

3. **UI/UX:**
   - Responsive navigation bar
   - Login form
   - User dropdown menu
   - Bootstrap styling

4. **Security:**
   - HTTPS/SSL configuration
   - JWT authentication
   - Password hashing với salt
   - CORS protection

### 🚧 Planned Features (Based on Navigation)

- Matches functionality
- Lists management
- Messages system
- User profile editing

---

## 🛠️ DEVELOPMENT TOOLS & PATTERNS

### Design Patterns

1. **Repository Pattern:** DataContext với Entity Framework
2. **Dependency Injection:** Services đăng ký trong Program.cs
3. **DTO Pattern:** Separation of concerns giữa entities và API responses
4. **Service Layer:** Business logic trong Services folder
5. **Extension Methods:** Clean service registration

### Angular Patterns

1. **Standalone Components:** Modern Angular architecture
2. **Signals:** Reactive state management
3. **Services với Injectable:** Singleton services
4. **RxJS Observables:** Async data handling
5. **Two-way Binding:** FormsModule với ngModel

### Code Quality

1. **TypeScript:** Strong typing
2. **Prettier:** Code formatting
3. **EditorConfig:** Consistent coding style
4. **Nullable Reference Types:** C# safety

---

## 📝 NOTES & BEST PRACTICES

### Security Considerations

1. ⚠️ **TokenKey:** Nên lưu trong environment variables, không commit vào source control
2. ⚠️ **Database Password:** Sử dụng secrets management trong production
3. ⚠️ **SSL Certificates:** Certificates trong repo chỉ dùng cho development

### Performance

1. **Entity Framework:** Async/await cho tất cả database operations
2. **Angular Signals:** Efficient change detection
3. **HttpClient:** Observable-based HTTP requests

### Maintainability

1. **Clean Architecture:** Separation of concerns
2. **Extension Methods:** Modular service configuration
3. **DTOs:** API contract stability
4. **TypeScript Interfaces:** Type safety

---

## 🐛 TROUBLESHOOTING

### Common Issues

1. **CORS Errors:**
   - Verify CORS configuration trong Program.cs
   - Check frontend URL matches allowed origins

2. **Database Connection:**
   - Verify SQL Server đang chạy
   - Check connection string trong appsettings.Development.json

3. **SSL Certificate:**
   - Trust development certificates
   - Verify certificate paths trong configuration

4. **JWT Token:**
   - Check TokenKey length (min 64 chars)
   - Verify token trong localStorage

---

## 📚 LEARNING RESOURCES

### Technologies Used

- [ASP.NET Core Documentation](https://docs.microsoft.com/aspnet/core)
- [Entity Framework Core](https://docs.microsoft.com/ef/core)
- [Angular Documentation](https://angular.dev)
- [JWT.io](https://jwt.io)
- [Bootstrap Documentation](https://getbootstrap.com)

---

## 👨‍💻 DEVELOPER INFORMATION

**Project Type:** Full-stack Web Application  
**Architecture:** Client-Server (SPA + REST API)  
**Development Status:** In Progress  
**Last Updated:** January 2026

---

## 📄 LICENSE

This project is for educational purposes.

---

**Tài liệu này được tạo tự động dựa trên phân tích source code của dự án Dating App.**
