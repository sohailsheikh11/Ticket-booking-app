package com.ticketbooking.controller;

import com.ticketbooking.dto.EventSeatResponseDto;
import com.ticketbooking.exception.GeneralException;
import com.ticketbooking.service.SeatService;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class SeatController {

    private final SeatService seatService;

    public SeatController(SeatService seatService) {
        this.seatService = seatService;
    }

    @GetMapping("/api/events/{eventId}/seats")
    public ResponseEntity<?> getSeats(
            @PathVariable Long eventId
    ) {
        try{
            return ResponseEntity.ok(seatService.getSeats(eventId));
        }catch (GeneralException e){

            throw new GeneralException("tickets not available for this event");

        }

    }
}
