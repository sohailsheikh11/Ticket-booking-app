package com.ticketbooking.controller;

import com.ticketbooking.config.CustomUserDetails;
import com.ticketbooking.dto.BookingRequestDto;
import com.ticketbooking.dto.BookingResponseDto;
import com.ticketbooking.exception.GeneralException;
import com.ticketbooking.exception.UserNotFound;
import com.ticketbooking.model.Booking;
import com.ticketbooking.model.User;
import com.ticketbooking.repository.BookingRepository;
import com.ticketbooking.service.BookingService;
import com.ticketbooking.service.UserService;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.http.HttpSession;
import org.apache.coyote.Response;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class BookingController {

    private final BookingService bookingService;



    public BookingController(BookingService bookingService,HttpSession session) {
        this.bookingService = bookingService;

    }

    @PostMapping("/api/bookings")
    public ResponseEntity<?> bookTicket( @RequestBody BookingRequestDto request, Authentication authentication ){


        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
      User user =  userDetails.getUser();
        Booking booking =  bookingService.bookTicket( request, user);

      return ResponseEntity.ok("successfully booked" + booking);

    }
    @PutMapping("/api/booking/{id}")
    public ResponseEntity<?> cancelBooking(@PathVariable Long id){

        BookingResponseDto responseDto =bookingService.cancelBooking(id);
        return ResponseEntity.ok(responseDto);

    }

    @GetMapping("/api/my-booking")
    public List<BookingResponseDto> showAllBookings(ServletRequest request, Authentication authentication){

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();

        User user = userDetails.getUser();

        if(user == null){
            throw new UserNotFound("please login");
        }

        return bookingService.showAllBookings(user);

    }


}
