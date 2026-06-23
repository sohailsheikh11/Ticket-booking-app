package com.ticketbooking.exception;

import com.ticketbooking.dto.ErrorResponseDto;
import com.ticketbooking.model.Booking;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {


    @ExceptionHandler(EventNotFoundException.class)
    public ResponseEntity<Map<String, Object>> handleEventNotFound(EventNotFoundException ex){

        return buildErrorResponse(ex.getMessage(), HttpStatus.NOT_FOUND);




    }

    @ExceptionHandler(InsufficientSeatsException.class)
    public ResponseEntity<Map<String, Object>> handleInsufficientSeatsException(InsufficientSeatsException ex){

        return buildErrorResponse(ex.getMessage(), HttpStatus.NOT_FOUND);

    }

    @ExceptionHandler(UserNotFound.class)
    public ResponseEntity<Map<String, Object>> handleUserNotFound(UserNotFound userNotFound){

        return buildErrorResponse(userNotFound.getMessage(), HttpStatus.NOT_FOUND);
    }
@ExceptionHandler(BookingNotAllowedException.class)
    public ResponseEntity<?> handleBookingNotAllowed(BookingNotAllowedException ex){

        return buildErrorResponse(ex.getMessage(), HttpStatus.UNAUTHORIZED);

    }
@ExceptionHandler(GeneralException.class)
    public ResponseEntity<Map<String, Object>> handleGeneralException(GeneralException ex){

        return buildErrorResponse(ex.getMessage(), HttpStatus.UNAUTHORIZED);

    }

    private ResponseEntity<Map<String, Object>> buildErrorResponse(String message, HttpStatus httpStatus) {

        Map errorResponse = new HashMap<>();

        errorResponse.put("message", message);
        errorResponse.put("status", httpStatus.value());
        errorResponse.put("time", LocalDateTime.now());

        return ResponseEntity.status(httpStatus).body(errorResponse);


    }


}
