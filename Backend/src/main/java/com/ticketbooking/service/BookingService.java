package com.ticketbooking.service;

import com.ticketbooking.dto.BookingRequestDto;
import com.ticketbooking.dto.BookingResponseDto;
import com.ticketbooking.exception.*;
import com.ticketbooking.model.Booking;
import com.ticketbooking.model.Event;
import com.ticketbooking.model.Seat;
import com.ticketbooking.model.User;
import com.ticketbooking.repository.BookingRepository;
import com.ticketbooking.repository.EventRepository;
import com.ticketbooking.repository.SeatRepository;
import com.ticketbooking.repository.UserRepository;

import jakarta.servlet.http.HttpSession;
import jakarta.transaction.Transactional;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class BookingService {

    public BookingRepository bookingRepository;
    public UserRepository userRepository;
    public EventRepository eventRepository;
    private EventService eventService;
    private SeatRepository seatRepository;
    public BookingService (BookingRepository bookingRepository, UserRepository userRepository, EventRepository eventRepository, EventService eventService, SeatRepository seatRepository){

        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
        this.eventRepository = eventRepository;
        this.eventService = eventService;
        this.seatRepository = seatRepository;

    }

    @Transactional
public Booking bookTicket( BookingRequestDto request, User u){



     if(u == null){
         throw new GeneralException("please login");
     }


     User user = userRepository.findByEmail(u.getEmail())
                .orElseThrow(()->new UserNotFound("User not found"));

        Event event = eventRepository.findById(request.getEventId()).orElseThrow(()-> new EventNotFoundException("event not found"));

       List<Seat> seats =  seatRepository.findAllById(request.getNumberOfSeats());





        if(event.getEventDate().isBefore(LocalDateTime.now())){
            throw new BookingNotAllowedException("can't book tickets for past dates");
        }

        if(event.getAvailableSeats() < request.getNumberOfSeats().size()){
            throw new InsufficientSeatsException("only " + event.getAvailableSeats() + "available");
        }
        eventService.updateAvailableSeats(event.getId(), request.getNumberOfSeats().size());

        Booking booking = new Booking();

        Double totalPrice = 0.0;

        for(Seat seat:seats){
            if(seat.getStatus() == Seat.SeatStatus.BOOKED){
                throw new GeneralException(
                        seat.getSeatNumber() + " already booked"
                );
            }

            totalPrice += seat.getPrice();

            seat.setStatus(Seat.SeatStatus.BOOKED);


        }

        booking.setUser(user);
        booking.setEvent(event);
        booking.setNumberOfSeats(request.getNumberOfSeats().size());
        booking.setTotalPrice(totalPrice);
        booking.setBookingTime(LocalDateTime.now());
        booking.setStatus(Booking.BookingStatus.CONFIRMED);

        event.setAvailableSeats(event.getAvailableSeats() - request.getNumberOfSeats().size());

        eventRepository.save(event);
        seatRepository.saveAll(seats);


        return bookingRepository.save(booking);



}

    public BookingResponseDto cancelBooking(long id) {

        Booking booking = bookingRepository.findById(id).orElseThrow(()-> new BookingNotAllowedException("Booking not allowed"));

        Event event = booking.getEvent();

        if(booking.getStatus().equals(Booking.BookingStatus.CANCELLED)){
            throw new GeneralException("already cancelled");
        }

        if(event.getEventDate().isBefore(LocalDateTime.now())){

            throw new BookingNotAllowedException("event is expired");

        }

        event.setAvailableSeats(event.getAvailableSeats() + booking.getNumberOfSeats());
        eventRepository.save(event);

        booking.setStatus(Booking.BookingStatus.CANCELLED);
        bookingRepository.save(booking);

        return createBookingResponse(booking);


    }

    public List<BookingResponseDto> showAllBookings(User user){


        List<BookingResponseDto> bookings = bookingRepository.findByUser(user).stream().map(this::createBookingResponse).toList();

        if(bookings.isEmpty()){
            throw new GeneralException("you dont have any bookings");
        }

        return bookings;




    }

    public BookingResponseDto createBookingResponse(Booking booking){
        BookingResponseDto response = new BookingResponseDto();

        response.setBookingId(booking.getId());
        response.setBookingTime(booking.getBookingTime());
        response.setStatus(booking.getStatus().toString());
        response.setNumberOfSeats(booking.getNumberOfSeats());
        response.setEventTitle(booking.getEvent().getName());
        response.setEventId(booking.getEvent().getId());
        response.setTotalPrice(booking.getTotalPrice());

        return response;


    }
}
