package com.ticketbooking.dto;

import com.ticketbooking.repository.SeatRepository;

public class SeatResponseDto {

        private Long id;
        private String seatNumber;
        private String row;
        private Integer column;
        private String seatType;
        private String status;
        private Double price;

        public SeatResponseDto(){}

    public SeatResponseDto(Long id, String seatNumber, String row, Integer column, String seatType, String status, Double price) {
        this.id = id;
        this.seatNumber = seatNumber;
        this.row = row;
        this.column = column;
        this.seatType = seatType;
        this.status = status;
        this.price = price;
    }

    // getters setters


    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getSeatNumber() {
        return seatNumber;
    }

    public void setSeatNumber(String seatNumber) {
        this.seatNumber = seatNumber;
    }

    public String getRow() {
        return row;
    }

    public void setRow(String row) {
        this.row = row;
    }

    public Integer getColumn() {
        return column;
    }

    public void setColumn(Integer column) {
        this.column = column;
    }

    public String getSeatType() {
        return seatType;
    }

    public void setSeatType(String seatType) {
        this.seatType = seatType;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Double getPrice() {
        return price;
    }

    public void setPrice(Double price) {
        this.price = price;
    }
}

