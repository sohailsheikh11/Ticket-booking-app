package com.ticketbooking.controller;

import com.ticketbooking.config.CustomUserDetails;
import com.ticketbooking.dto.LoginRequestDto;
import com.ticketbooking.dto.UserRequestDto;
import com.ticketbooking.dto.UserResponseDto;
import com.ticketbooking.exception.GeneralException;
import com.ticketbooking.exception.UserNotFound;
import com.ticketbooking.model.User;
import com.ticketbooking.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
public class UserController {

    UserService userService;
    private final AuthenticationManager authenticationManager;

    public UserController(UserService userService, AuthenticationManager authenticationManager) {
        this.userService = userService;
        this.authenticationManager = authenticationManager;
    }

    @PostMapping("/api/register")
    public ResponseEntity<UserResponseDto> register(@RequestBody UserRequestDto userRequestDto){

        System.out.println("REGISTER CONTROLLER HIT");

        UserResponseDto user = userService.createUser(userRequestDto);



        return ResponseEntity.ok(user);
    }

    @PostMapping("/api/login")
    public ResponseEntity<?> login(@RequestBody LoginRequestDto dto,  HttpServletRequest request){

        try{
            Authentication authentication =
                    authenticationManager.authenticate(

                            new UsernamePasswordAuthenticationToken(
                                    dto.getEmail(),
                                    dto.getPassword()
                            )
                    );

            SecurityContext context =
                    SecurityContextHolder.createEmptyContext();

            context.setAuthentication(authentication);

            SecurityContextHolder.setContext(context);


            HttpSession session =  request.getSession(true);

            session.setAttribute(
                    "SPRING_SECURITY_CONTEXT",
                    context
            );


            return ResponseEntity.ok("Login Successful");


        } catch (BadCredentialsException e) {
            throw new GeneralException("user not found");
        }

    }

    @GetMapping("/test-auth")
    public String testAuth(Authentication authentication) {



        return authentication == null
                ? "Not Logged In"
                : authentication.getName();
    }

    @GetMapping("/api/logout")
    public String logOut(HttpSession session){

        session.invalidate();
        return "logged out";
    }
   @PutMapping("/api/users")
    public String updatePassword(@RequestBody LoginRequestDto requestDto){

        String email =  requestDto.getEmail();

     String password = requestDto.getPassword();


     String message = userService.updatePassword(email, password);

       return message;
    }
    @GetMapping("/api/user")
    public UserResponseDto getUser(Authentication authentication){

        if(authentication == null){
            throw new UserNotFound("Please login");
        }

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();

        UserResponseDto dto = new UserResponseDto();
        dto.setId(userDetails.getUser().getId());
        dto.setEmail(userDetails.getUsername());
        dto.setName(userDetails.getUser().getName());
        dto.setRole(userDetails.getUser().getRole());




        return  dto;

    }

    @DeleteMapping("/api/users")
    public String deleteUser(Authentication authentication){

        if(authentication == null){
            throw new UserNotFound("please login first");
        }

      UserDetails userDetails = (UserDetails) authentication.getPrincipal();

     String email = userDetails.getUsername();

      userService.deleteUser(email);

     return email + "is deleted";



    }

}
