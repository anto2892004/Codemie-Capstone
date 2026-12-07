@EPMCDMETST-76737
Feature: Error handling, clearing of results and accessibility
  Any validation error hides and clears the results. Errors use role alert and aria-invalid.

  Background:
    Given the bill calculator page is open

  @FR-5 @NFR-2
  Scenario: Initial state has no results, errors or aria-invalid flags
    Then the results area is hidden
    And no error message is visible for price, quantity or discount
    And none of the three inputs is marked aria-invalid

  @AC-3 @FR-5 @smoke
  Scenario: Invalid discount clears a previously displayed result
    Given the user has calculated price "50.00", quantity "2" and discount "10"
    And the results show Final total "90.00"
    When the user changes the discount to "100.01" and clicks Calculate
    Then the discount error "Discount must be a number from 0 to 100 with up to 2 decimal places." is shown
    And the results area is hidden and empty
    And no price or quantity error is visible

  @AC-3 @FR-5
  Scenario: No stale value remains after an error
    Given the user has calculated price "50.00", quantity "2" and discount "10"
    When the user changes the discount to "abc" and clicks Calculate
    Then the results area does not contain "90.00"

  @FR-5
  Scenario: Invalid price clears a previously displayed result
    Given the user has calculated price "50.00", quantity "2" and discount "10"
    When the user changes the price to "abc" and clicks Calculate
    Then the price error M-3 is shown
    And the results area is hidden and empty

  @FR-5
  Scenario: Invalid quantity clears a previously displayed result
    Given the user has calculated price "50.00", quantity "2" and discount "10"
    When the user changes the quantity to "0" and clicks Calculate
    Then the quantity error M-4 is shown
    And the results area is hidden and empty

  @FR-5 @AC-1 @NFR-2
  Scenario: Correcting the discount removes the error and shows the result
    Given the user has calculated price "50.00", quantity "2" and discount "ten"
    When the user changes the discount to "10" and clicks Calculate
    Then the results are shown with Subtotal "100.00", Discount amount "10.00" and Final total "90.00"
    And the discount error is empty and hidden
    And the discount input is not marked aria-invalid

  @FR-5 @AC-3
  Scenario: Mixed invalid price and discount show both messages
    When the user calculates price "abc", quantity "2" and discount "101"
    Then the price error M-3 is shown
    And the discount error M-7 is shown
    And no quantity error is visible
    And the results area is hidden and empty

  @FR-5
  Scenario: Mixed invalid quantity and discount show both messages
    When the user calculates price "10", quantity "0" and discount "-5"
    Then the quantity error M-4 is shown
    And the discount error M-7 is shown
    And no price error is visible
    And the results area is hidden and empty

  @FR-5 @NFR-2
  Scenario: All three inputs invalid
    When the user calculates price "", quantity "" and discount "x"
    Then the price error M-1, the quantity error M-2 and the discount error M-7 are shown
    And all three inputs are marked aria-invalid "true"
    And the results area is hidden and empty

  @FR-5
  Scenario: Invalid price and quantity with a valid discount do not flag the discount
    When the user calculates price "", quantity "" and discount "10"
    Then the price error M-1 and the quantity error M-2 are shown
    And no discount error is visible
    And the discount input is not marked aria-invalid

  @FR-5
  Scenario: Invalid entries are kept in the field for correction
    When the user calculates price "10", quantity "1" and discount "ten"
    Then the discount input still contains "ten"

  @NFR-2
  Scenario: Error elements are alerts and are referenced by their inputs
    Then "#price-error", "#quantity-error" and "#discount-error" have role "alert"
    And each input has aria-describedby pointing to its error element

  @NFR-2 @FR-5
  Scenario: Discount error is announced as an alert
    When the user calculates price "10", quantity "1" and discount "200"
    Then an element with role alert contains the M-7 text
    And the control labelled "Discount (%)" has aria-invalid "true"

  @NFR-2 @FR-4
  Scenario: Results region is a live status region
    Then the results region has role "status"

  @NFR-1
  Scenario: No external requests, strict CSP kept and no console errors
    When the user calculates price "50.00", quantity "2" and discount "10"
    Then the page CSP still declares default-src none, script-src self and connect-src none
    And no request is made to a non-local host
    And no console or page error is raised

  @NFR-1
  Scenario: Entered text is never rendered as HTML
    When the user calculates price "10", quantity "1" and discount "<b id=injected>10</b>"
    Then the discount error M-7 is shown
    And no element with id "injected" exists on the page
