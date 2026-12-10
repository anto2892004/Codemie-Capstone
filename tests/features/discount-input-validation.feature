@EPMCDMETST-76737
Feature: Discount percentage input and validation
  As a customer
  I want to optionally enter a discount percentage
  So that only valid discounts (0 to 100, up to 2 decimals) are applied to my bill

  Background:
    Given the bill calculator page is open
    And the item price is "10.00" and the item quantity is "1"

  @FR-1 @smoke
  Scenario: Discount field is present, labelled and empty by default
    Then a field labelled "Discount (%)" is visible and empty
    And no discount error message is visible
    And the legacy single total output "#total-output" does not exist

  @FR-1 @FR-2 @AC-2 @smoke
  Scenario: Blank discount is valid and treated as 0 percent
    When the user leaves the discount blank and clicks Calculate
    Then the results are shown with Subtotal "10.00", Discount amount "0.00" and Final total "10.00"
    And no discount error message is visible

  @FR-2 @AC-2
  Scenario: Whitespace-only discount is treated as blank
    When the user enters "   " as the discount and clicks Calculate
    Then the results are shown with Subtotal "10.00", Discount amount "0.00" and Final total "10.00"

  @FR-2 @AC-1
  Scenario Outline: Valid discount values are accepted
    When the user enters "<discount>" as the discount and clicks Calculate
    Then the results are shown
    And no discount error message is visible
    And the discount input is not marked aria-invalid

    Examples:
      | discount |
      | 0        |
      | 0.0      |
      | 0.00     |
      | 0.01     |
      | 10       |
      | 10.5     |
      | 10.50    |
      | 99.99    |
      | 100      |
      | 100.0    |
      | 100.00   |

  @FR-2 @FR-5 @AC-3
  Scenario Outline: Invalid discount values are rejected with message M-7
    When the user enters "<discount>" as the discount and clicks Calculate
    Then the discount error "Discount must be a number from 0 to 100 with up to 2 decimal places." is shown
    And the discount input is marked aria-invalid "true"
    And the results area is hidden and empty

    Examples:
      | discount | reason                      |
      | -1       | negative                    |
      | -0.01    | small negative              |
      | 100.01   | just above upper boundary   |
      | 101      | above 100                   |
      | 1000     | four whole digits           |
      | 10.123   | three decimal places        |
      | 0.001    | three decimals near zero    |
      | 100.001  | three decimals above 100    |
      | ten      | non-numeric text            |
      | 10%      | percent sign                |
      | 1e1      | exponent notation           |
      | 1,5      | comma as decimal separator  |
      | abc10    | letters followed by digits  |
      | --5      | double sign                 |

  @FR-1
  Scenario: Calculation does not alter the entered values
    Given the user enters price "10.00", quantity "1" and discount "10.50"
    When the user clicks Calculate
    Then the price input still contains "10.00"
    And the quantity input still contains "1"
    And the discount input still contains "10.50"
